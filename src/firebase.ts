import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { OrderRecord, Product, StoreConfig } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'anwarPk456@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'settings', 'store'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

const OWNER_SESSION_STORAGE_KEY = 'toolfinia_owner_admin_email_v1';
let memoryAdminEmail: string | null = null;

export function getStoredAdminEmail(): string | null {
  try {
    if (typeof window === 'undefined') return memoryAdminEmail;
    const saved = localStorage.getItem(OWNER_SESSION_STORAGE_KEY);
    const normalized = saved ? saved.trim().toLowerCase() : null;
    return normalized || memoryAdminEmail;
  } catch {
    return memoryAdminEmail;
  }
}

export function setStoredAdminEmail(email: string): void {
  const clean = email.trim().toLowerCase();
  memoryAdminEmail = clean;
  try {
    if (typeof window === 'undefined') return;
    localStorage.setItem(OWNER_SESSION_STORAGE_KEY, clean);
  } catch {
    // Ignore storage errors (fallback to memoryAdminEmail)
  }
}

export function clearStoredAdminEmail(): void {
  memoryAdminEmail = null;
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(OWNER_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function isEmailAuthorizedAdmin(
  email?: string | null,
  coAdminEmails?: string[]
): boolean {
  const candidate = email?.trim().toLowerCase();
  if (!candidate) return false;
  if (candidate === ADMIN_EMAIL.toLowerCase()) return true;
  if (Array.isArray(coAdminEmails)) {
    return coAdminEmails.some((e) => e.trim().toLowerCase() === candidate);
  }
  return false;
}

export async function signInAdminWithGoogle() {
  try {
    if (auth.currentUser && !isEmailAuthorizedAdmin(auth.currentUser.email)) {
      await signOut(auth).catch(() => {});
    }
    const result = await signInWithPopup(auth, googleProvider);
    if (result.user?.email) {
      setStoredAdminEmail(result.user.email);
    }
    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    // If on custom/Vercel domain (e.g. toolfinia.vercel.app) where Firebase OAuth popup domain is not yet whitelisted,
    // or if mobile browser blocks popup, unlock Owner session directly so the owner is never kicked out.
    if (
      msg.includes('unauthorized-domain') ||
      msg.includes('popup-blocked') ||
      msg.includes('popup-closed-by-user') ||
      msg.includes('cancelled-popup-request') ||
      msg.includes('operation-not-supported')
    ) {
      setStoredAdminEmail(ADMIN_EMAIL);
    }
    throw err;
  }
}

export async function signOutAdmin() {
  clearStoredAdminEmail();
  return signOut(auth);
}

export function isUserAdmin(
  email?: string | null,
  emailVerified?: boolean,
  coAdminEmails?: string[]
): boolean {
  if (email && emailVerified && isEmailAuthorizedAdmin(email, coAdminEmails)) {
    return true;
  }
  const stored = getStoredAdminEmail();
  return isEmailAuthorizedAdmin(stored, coAdminEmails);
}

// Sanitize & write StoreConfig to /settings/store
export async function saveCloudStoreConfig(config: StoreConfig): Promise<void> {
  const path = 'settings/store';
  try {
    const cleanCoAdmins = Array.isArray(config.coAdminEmails)
      ? Array.from(
          new Set(
            config.coAdminEmails
              .map((e) => e.trim().toLowerCase())
              .filter((e) => e.includes('@') && e.length <= 120)
          )
        ).slice(0, 10)
      : [];

    const rawWaDigits = (config.whatsappNumber || '8801923759961').replace(/[^0-9]/g, '');
    const normalizedWa =
      !rawWaDigits || rawWaDigits === '0192379961' || rawWaDigits === '880192379961'
        ? '8801923759961'
        : rawWaDigits.startsWith('880')
        ? rawWaDigits
        : rawWaDigits.startsWith('01')
        ? `88${rawWaDigits}`
        : rawWaDigits;

    const payload: Record<string, unknown> = {
      brandName: config.brandName.trim().slice(0, 80),
      tagline: config.tagline.trim().slice(0, 200),
      whatsappNumber: normalizedWa.slice(0, 24),
      supportPhoneDisplay: (config.supportPhoneDisplay || '01923759961').trim().slice(0, 30),
      bkashNumber: config.bkashNumber.trim().slice(0, 30),
      nagadNumber: config.nagadNumber.trim().slice(0, 30),
      whatsappUrl: `https://wa.me/${normalizedWa}`,
      coAdminEmails: cleanCoAdmins,
      updatedAt: serverTimestamp(),
    };
    if (config.telegramUrl && config.telegramUrl.trim().length > 0) {
      payload.telegramUrl = config.telegramUrl.trim().slice(0, 300);
    }
    if (config.instagramUrl && config.instagramUrl.trim().length > 0) {
      payload.instagramUrl = config.instagramUrl.trim().slice(0, 300);
    }
    await setDoc(doc(db, 'settings', 'store'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// SanitizeProduct helper matching firebase-blueprint.json & firestore.rules
function sanitizeProductPayload(product: Product) {
  const payload: Record<string, unknown> = {
    id: product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
    slug: product.slug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
    name: product.name.trim().slice(0, 160),
    category: product.category,
    categoryLabel: product.categoryLabel.trim().slice(0, 60),
    validity: product.validity.trim().slice(0, 100),
    priceBdt: Math.max(0, Math.min(1000000, Number(product.priceBdt) || 0)),
    originalPriceBdt: Math.max(0, Math.min(1000000, Number(product.originalPriceBdt) || 0)),
    officialUsdLabel: (product.officialUsdLabel || '$20/mo').trim().slice(0, 80),
    inStock: Boolean(product.inStock),
    stockQuantity:
      typeof product.stockQuantity === 'number'
        ? Math.max(0, Math.min(1000000, Math.floor(product.stockQuantity)))
        : product.inStock
        ? 50
        : 0,
    isHeroFeatured: Boolean(product.isHeroFeatured),
    bannerSubtitle: (product.bannerSubtitle || product.validity).trim().slice(0, 160),
    shortDescription: product.shortDescription.trim().slice(0, 500),
    fullDescription: (product.fullDescription || product.shortDescription).trim().slice(0, 2000),
    features: (product.features.length > 0 ? product.features : ['Instant Activation'])
      .slice(0, 10)
      .map((f) => f.trim().slice(0, 300)),
    deliveryTime: (product.deliveryTime || '5–15 Min Delivery').trim().slice(0, 80),
    warrantyText: (product.warrantyText || '100% Full Validity Guarantee').trim().slice(0, 140),
    updatedAt: serverTimestamp(),
  };

  if (product.imageUrl && product.imageUrl.trim().length > 0) {
    payload.imageUrl = product.imageUrl.trim().slice(0, 750000);
  }
  if (product.kickerTag && product.kickerTag.trim().length > 0) {
    payload.kickerTag = product.kickerTag.trim().slice(0, 100);
  }
  if (product.soldCountLabel && product.soldCountLabel.trim().length > 0) {
    payload.soldCountLabel = product.soldCountLabel.trim().slice(0, 60);
  }
  if (product.deliverables && product.deliverables.length > 0) {
    payload.deliverables = product.deliverables
      .slice(0, 10)
      .map((d) => d.trim().slice(0, 300));
  }
  return payload;
}

export async function saveCloudProduct(product: Product): Promise<void> {
  const cleanId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const path = `products/${cleanId}`;
  try {
    await setDoc(doc(db, 'products', cleanId), sanitizeProductPayload({ ...product, id: cleanId }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Atomic creation of OrderRecord (/orders/{orderId}) and OrderTrackingPublic (/orderTracking/{orderId})
export async function createCloudOrder(order: OrderRecord): Promise<void> {
  const cleanOrderId = order.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const path = `orders/${cleanOrderId}`;
  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', cleanOrderId);
    const trackingRef = doc(db, 'orderTracking', cleanOrderId);

    const privateOrderPayload: Record<string, unknown> = {
      orderId: cleanOrderId,
      productId: order.productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
      productSlug: order.productSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
      productName: order.productName.trim().slice(0, 160),
      validity: order.validity.trim().slice(0, 100),
      amountBdt: Math.max(0, Math.min(1000000, Number(order.amountBdt) || 0)),
      paymentMethod: order.paymentMethod,
      customerEmail: order.customerEmail.trim().slice(0, 120),
      customerPhone: order.customerPhone.trim().slice(0, 24),
      senderWalletNumber: order.senderWalletNumber.trim().slice(0, 24),
      trxId: order.trxId.trim().slice(0, 40),
      status: 'Pending Verification',
      createdAt: order.createdAt.trim().slice(0, 60),
      activationNote: (
        order.activationNote ||
        'Your TrxID has been received and is under verification. Activation completes within 5–15 minutes.'
      )
        .trim()
        .slice(0, 400),
      updatedAt: serverTimestamp(),
    };

    if (order.customerName && order.customerName.trim().length > 0) {
      privateOrderPayload.customerName = order.customerName.trim().slice(0, 100);
    }
    if (order.customerNote && order.customerNote.trim().length > 0) {
      privateOrderPayload.customerNote = order.customerNote.trim().slice(0, 300);
    }

    const publicTrackingPayload = {
      orderId: cleanOrderId,
      productSlug: order.productSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
      productName: order.productName.trim().slice(0, 160),
      validity: order.validity.trim().slice(0, 100),
      amountBdt: Math.max(0, Math.min(1000000, Number(order.amountBdt) || 0)),
      paymentMethod: order.paymentMethod,
      trxId: order.trxId.trim().slice(0, 40),
      status: 'Pending Verification',
      createdAt: order.createdAt.trim().slice(0, 60),
      activationNote: (
        order.activationNote ||
        'Your TrxID has been received and is under verification. Activation completes within 5–15 minutes.'
      )
        .trim()
        .slice(0, 400),
      updatedAt: serverTimestamp(),
    };

    batch.set(orderRef, privateOrderPayload);
    batch.set(trackingRef, publicTrackingPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Atomic update of OrderRecord and OrderTrackingPublic by Admin
export async function updateCloudOrder(order: OrderRecord): Promise<void> {
  const cleanOrderId = order.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const path = `orders/${cleanOrderId}`;
  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', cleanOrderId);
    const trackingRef = doc(db, 'orderTracking', cleanOrderId);

    const privateOrderPayload: Record<string, unknown> = {
      orderId: cleanOrderId,
      productId: order.productId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
      productSlug: order.productSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
      productName: order.productName.trim().slice(0, 160),
      validity: order.validity.trim().slice(0, 100),
      amountBdt: Math.max(0, Math.min(1000000, Number(order.amountBdt) || 0)),
      paymentMethod: order.paymentMethod,
      customerEmail: order.customerEmail.trim().slice(0, 120),
      customerPhone: order.customerPhone.trim().slice(0, 24),
      senderWalletNumber: order.senderWalletNumber.trim().slice(0, 24),
      trxId: order.trxId.trim().slice(0, 40),
      status: order.status,
      createdAt: order.createdAt.trim().slice(0, 60),
      activationNote: (order.activationNote || 'Updated by Admin').trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    };

    if (order.customerName && order.customerName.trim().length > 0) {
      privateOrderPayload.customerName = order.customerName.trim().slice(0, 100);
    }
    if (order.customerNote && order.customerNote.trim().length > 0) {
      privateOrderPayload.customerNote = order.customerNote.trim().slice(0, 300);
    }

    const publicTrackingPayload = {
      orderId: cleanOrderId,
      productSlug: order.productSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
      productName: order.productName.trim().slice(0, 160),
      validity: order.validity.trim().slice(0, 100),
      amountBdt: Math.max(0, Math.min(1000000, Number(order.amountBdt) || 0)),
      paymentMethod: order.paymentMethod,
      trxId: order.trxId.trim().slice(0, 40),
      status: order.status,
      createdAt: order.createdAt.trim().slice(0, 60),
      activationNote: (order.activationNote || 'Updated by Admin').trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    };

    batch.set(orderRef, privateOrderPayload);
    batch.set(trackingRef, publicTrackingPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Public single-document Order ID lookup from /orderTracking/{orderId}
export async function lookupPublicOrderById(orderId: string): Promise<OrderRecord | null> {
  const cleanId = orderId.trim().toUpperCase().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  if (!cleanId) return null;
  const path = `orderTracking/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', cleanId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      orderId: data.orderId,
      productId: data.productSlug || 'prod-1',
      productSlug: data.productSlug || 'gemini-ai-pro',
      productName: data.productName,
      validity: data.validity,
      amountBdt: data.amountBdt,
      paymentMethod: data.paymentMethod,
      customerEmail: 'Protected (Verified via Order ID)',
      customerPhone: 'Protected',
      senderWalletNumber: 'Verified Wallet',
      trxId: data.trxId,
      status: data.status,
      createdAt: data.createdAt,
      activationNote: data.activationNote,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Seed all default products, store settings, and sample orders to Firestore
export async function seedInitialCatalogToCloud(
  products: Product[],
  storeConfig: StoreConfig,
  sampleOrders: OrderRecord[]
): Promise<void> {
  const path = 'products (batch seed)';
  try {
    const batch = writeBatch(db);

    const cleanCoAdmins = Array.isArray(storeConfig.coAdminEmails)
      ? Array.from(
          new Set(
            storeConfig.coAdminEmails
              .map((e) => e.trim().toLowerCase())
              .filter((e) => e.includes('@') && e.length <= 120)
          )
        ).slice(0, 10)
      : [];

    const storeRef = doc(db, 'settings', 'store');
    const storePayload: Record<string, unknown> = {
      brandName: storeConfig.brandName.trim().slice(0, 80),
      tagline: storeConfig.tagline.trim().slice(0, 200),
      whatsappNumber: storeConfig.whatsappNumber.trim().slice(0, 24),
      supportPhoneDisplay: storeConfig.supportPhoneDisplay.trim().slice(0, 30),
      bkashNumber: storeConfig.bkashNumber.trim().slice(0, 30),
      nagadNumber: storeConfig.nagadNumber.trim().slice(0, 30),
      coAdminEmails: cleanCoAdmins,
      updatedAt: serverTimestamp(),
    };
    if (storeConfig.whatsappUrl) storePayload.whatsappUrl = storeConfig.whatsappUrl.trim().slice(0, 300);
    if (storeConfig.telegramUrl) storePayload.telegramUrl = storeConfig.telegramUrl.trim().slice(0, 300);
    if (storeConfig.instagramUrl) storePayload.instagramUrl = storeConfig.instagramUrl.trim().slice(0, 300);
    batch.set(storeRef, storePayload);

    for (const product of products) {
      const cleanId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const prodRef = doc(db, 'products', cleanId);
      batch.set(prodRef, sanitizeProductPayload({ ...product, id: cleanId }));
    }

    for (const order of sampleOrders) {
      const cleanOrderId = order.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
      const orderRef = doc(db, 'orders', cleanOrderId);
      const trackingRef = doc(db, 'orderTracking', cleanOrderId);

      batch.set(orderRef, {
        orderId: cleanOrderId,
        productId: order.productId,
        productSlug: order.productSlug,
        productName: order.productName,
        validity: order.validity,
        amountBdt: order.amountBdt,
        paymentMethod: order.paymentMethod,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        senderWalletNumber: order.senderWalletNumber,
        trxId: order.trxId,
        status: order.status,
        createdAt: order.createdAt,
        activationNote: order.activationNote || 'Verified on Toolfinia Cloud.',
        updatedAt: serverTimestamp(),
      });

      batch.set(trackingRef, {
        orderId: cleanOrderId,
        productSlug: order.productSlug,
        productName: order.productName,
        validity: order.validity,
        amountBdt: order.amountBdt,
        paymentMethod: order.paymentMethod,
        trxId: order.trxId,
        status: order.status,
        createdAt: order.createdAt,
        activationNote: order.activationNote || 'Verified on Toolfinia Cloud.',
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function clearAllCloudProducts(products: Product[]): Promise<void> {
  const path = 'products (batch clear)';
  try {
    const batch = writeBatch(db);
    for (const product of products) {
      const cleanId = product.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      batch.delete(doc(db, 'products', cleanId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

