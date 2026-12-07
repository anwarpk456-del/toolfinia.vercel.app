# Toolfinia Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants

1. **Admin Authority Invariant**: Only a verified user (`request.auth != null && request.auth.token.email_verified == true`) whose email matches the bootstrapped owner email (`anwarPk456@gmail.com`) or whose UID exists in `/admins/$(request.auth.uid)` may mutate `/settings/{settingId}`, `/products/{productId}`, or update/list `/orders/{orderId}`.
2. **PII Isolation Invariant**: `/orders/{orderId}` contains customer PII (`customerEmail`, `customerPhone`, `senderWalletNumber`). Public `list` or `get` on `/orders/{orderId}` is strictly prohibited for non-admins. Public order status lookup by Order ID uses `/orderTracking/{orderId}` (which stores zero email/phone PII) and only allows single-document `get` (never `list` scraping) when `isValidId(orderId)`.
3. **Atomic Order Creation Invariant**: Creating a new order in `/orders/{orderId}` requires initial status `'Pending Verification'`, valid field lengths/types, `updatedAt == request.time`, and atomic creation of the corresponding `/orderTracking/{orderId}` document via `existsAfter()`.
4. **Schema & Volumetric Invariant**: Every string and list is strictly bounded by `.size()` checks and regex ID guards (`^[a-zA-Z0-9_\-]+$`) to prevent Denial-of-Wallet and Shadow-Field attacks.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Shadow Field Injection on Order Create**: Sending `isVerified: true` alongside required fields in `/orders/ORD-12345` -> `PERMISSION_DENIED` (`hasOnly` check fails).
2. **Unverified Admin Email Spoof**: User with `email == 'anwarPk456@gmail.com'` but `email_verified == false` attempting to update `/settings/store` -> `PERMISSION_DENIED`.
3. **Public Scraping of Customer PII (`list` on `/orders`)**: Unauthenticated or non-admin user querying `collection(db, 'orders')` -> `PERMISSION_DENIED`.
4. **Public Scraping of Order Tracking (`list` on `/orderTracking`)**: Attacker attempting `getDocs(collection(db, 'orderTracking'))` -> `PERMISSION_DENIED` (`allow list: if isAdmin()`).
5. **Status Shortcutting on Order Create**: Customer creating an order with `status: 'Activated'` directly -> `PERMISSION_DENIED` (create requires `incoming().status == 'Pending Verification'`).
6. **Orphaned Order without Tracking Sync**: Creating `/orders/ORD-99999` without writing `/orderTracking/ORD-99999` in the same batch -> `PERMISSION_DENIED` (`existsAfter` check fails).
7. **ID Poisoning Attack**: Creating a product or order with a 500-character or special-character document ID -> `PERMISSION_DENIED` (`isValidId` fails).
8. **Denial-of-Wallet Oversized String**: Submitting a 10,000-character `customerNote` or `fullDescription` -> `PERMISSION_DENIED` (`.size()` boundary fails).
9. **Unauthorized Product Price Tampering**: Non-admin attempting to update `priceBdt: 1` on `/products/prod-1` -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Submitting a forged past or future `updatedAt` timestamp instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
11. **Privilege Escalation via `/admins` Self-Write**: Non-admin user writing their own UID to `/admins/{uid}` -> `PERMISSION_DENIED`.
12. **Value Poisoning on Order Status Update**: Admin or user attempting to set `status: 'HackedStatus'` or a boolean -> `PERMISSION_DENIED` (`isValidOrderRecord` enum check fails).
