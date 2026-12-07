export type ProductCategory =
  | 'all'
  | 'ai-subscriptions'
  | 'ai-tools'
  | 'design-tools'
  | 'productivity'
  | 'courses'
  | 'ebooks'
  | 'github-repos';

export interface ProductPlanOption {
  label: string;
  priceBdt: number;
  originalPriceBdt: number;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  imageUrl?: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  validity: string;
  priceBdt: number;
  originalPriceBdt: number;
  officialUsdLabel: string;
  inStock: boolean;
  stockQuantity?: number;
  isHeroFeatured?: boolean;
  kickerTag?: string;
  bannerSubtitle: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  deliveryTime: string;
  warrantyText: string;
  soldCountLabel?: string;
  planOptions?: ProductPlanOption[];
  productFaqs?: ProductFaq[];
  deliverables?: string[];
}

export interface StoreConfig {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  supportPhoneDisplay: string;
  bkashNumber: string;
  nagadNumber: string;
  whatsappUrl?: string;
  telegramUrl?: string;
  instagramUrl?: string;
  coAdminEmails?: string[];
}

export type OrderStatus = 'Pending Verification' | 'Processing' | 'Activated';

export interface OrderRecord {
  orderId: string;
  productId: string;
  productSlug: string;
  productName: string;
  validity: string;
  amountBdt: number;
  paymentMethod: 'bkash' | 'nagad';
  customerName?: string;
  customerEmail: string;
  customerPhone: string;
  customerNote?: string;
  senderWalletNumber: string;
  trxId: string;
  status: OrderStatus;
  createdAt: string;
  activationNote?: string;
}

export interface CustomerReview {
  id: string;
  initials: string;
  name: string;
  role: string;
  city: string;
  purchasedItem: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
