import React, { useState, useMemo, useRef } from 'react';
import { User } from 'firebase/auth';
import {
  ShieldCheck,
  LogOut,
  ArrowLeft,
  TrendingUp,
  Package,
  ClipboardCheck,
  Settings,
  Plus,
  Edit3,
  Trash2,
  Upload,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  MessageCircle,
  Save,
  X,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Users,
  UserPlus,
  Download,
  Copy,
  Mail,
  Boxes,
  AlertTriangle,
  Minus,
  ExternalLink,
  Globe,
  GitBranch,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  StoreConfig,
  OrderRecord,
  OrderStatus,
} from '../types';
import {
  ADMIN_EMAIL,
  auth,
  signInAdminWithGoogle,
  signOutAdmin,
  isEmailAuthorizedAdmin,
  getStoredAdminEmail,
  setStoredAdminEmail,
  saveCloudProduct,
  deleteCloudProduct,
  updateCloudOrder,
  saveCloudStoreConfig,
  seedInitialCatalogToCloud,
  clearAllCloudProducts,
} from '../firebase';
import { signOut } from 'firebase/auth';
import { ProductVisualBanner, BkashBadge, NagadBadge } from './ProductIcon';
import { buildWhatsAppOrderUrl, buildAdminServeWhatsAppUrl } from '../data/products';
import { downloadOfficialOrderReceipt } from '../utils/receiptGenerator';
import { AdminClaudeLandingTab } from './AdminClaudeLandingTab';

interface AdminDashboardViewProps {
  currentUser: User | null;
  sessionAdminEmail?: string | null;
  onAdminSessionChange?: (email: string | null) => void;
  products: Product[];
  orders: OrderRecord[];
  storeConfig: StoreConfig;
  onUpdateProducts: (products: Product[]) => void;
  onUpdateOrders: (orders: OrderRecord[]) => void;
  onUpdateStoreConfig: (config: StoreConfig) => void;
  onBackToStore: () => void;
  onOpenClaudeLanding?: () => void;
}

const CATEGORY_OPTIONS: { value: Exclude<ProductCategory, 'all'>; label: string }[] = [
  { value: 'ai-subscriptions', label: 'AI Subscriptions' },
  { value: 'ai-tools', label: 'AI & Video Tools' },
  { value: 'design-tools', label: 'Editing Products' },
  { value: 'productivity', label: 'Productivity & VPN' },
  { value: 'courses', label: 'Courses' },
  { value: 'ebooks', label: 'PDF Books & Ebooks' },
  { value: 'github-repos', label: 'Trending GitHub Repos' },
];

// Client-side HTML5 canvas image compressor for instant Firestore banner storage
async function compressBannerImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 1120;
        const maxHeight = 630;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  currentUser,
  sessionAdminEmail,
  onAdminSessionChange,
  products,
  orders,
  storeConfig,
  onUpdateProducts,
  onUpdateOrders,
  onUpdateStoreConfig,
  onBackToStore,
  onOpenClaudeLanding,
}) => {
  const [localAdminEmail, setLocalAdminEmail] = useState<string | null>(() =>
    getStoredAdminEmail()
  );
  const [directEmailInput, setDirectEmailInput] = useState<string>(ADMIN_EMAIL);

  const isFirebaseGoogleAdmin = Boolean(
    currentUser?.email &&
      currentUser.emailVerified &&
      isEmailAuthorizedAdmin(currentUser.email, storeConfig.coAdminEmails)
  );
  const fallbackSessionEmail =
    localAdminEmail || sessionAdminEmail || getStoredAdminEmail();
  const isSessionAdmin = Boolean(
    fallbackSessionEmail &&
      isEmailAuthorizedAdmin(fallbackSessionEmail, storeConfig.coAdminEmails)
  );
  const isAuthorizedAdmin = isFirebaseGoogleAdmin || isSessionAdmin;
  const effectiveAdminEmail =
    (isFirebaseGoogleAdmin ? currentUser?.email : null) ||
    (isSessionAdmin ? fallbackSessionEmail : null) ||
    currentUser?.email ||
    ADMIN_EMAIL;

  const [activeTab, setActiveTab] = useState<
    | 'products'
    | 'inventory'
    | 'orders'
    | 'claude-landing'
    | 'analytics'
    | 'admins'
    | 'settings'
  >('products');
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  // Co-Admin Invite state
  const [newCoAdminEmail, setNewCoAdminEmail] = useState('');
  const [isSavingCoAdmin, setIsSavingCoAdmin] = useState(false);
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);
  const [copiedDeployKey, setCopiedDeployKey] = useState<string | null>(null);

  // Stock & Available Inventory state
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<
    'all' | 'available' | 'low-stock' | 'out-of-stock'
  >('all');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] =
    useState<ProductCategory>('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [stockEdits, setStockEdits] = useState<Record<string, number>>({});

  // Order Verification state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [editingOrderNotes, setEditingOrderNotes] = useState<Record<string, string>>({});

  // Product Editor state
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<ProductCategory>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Quick inline edit state for price, sold count & stock quantity
  const [inlineEdits, setInlineEdits] = useState<
    Record<
      string,
      {
        priceBdt: number;
        originalPriceBdt: number;
        soldCountLabel: string;
        stockQuantity: number;
      }
    >
  >({});

  const emptyProductDraft: Product = {
    id: `prod-${Date.now().toString().slice(-5)}`,
    slug: `custom-product-${Date.now().toString().slice(-4)}`,
    name: '',
    imageUrl: '',
    category: 'ai-subscriptions',
    categoryLabel: 'AI Subscriptions',
    validity: '12 Months Validity',
    priceBdt: 499,
    originalPriceBdt: 1500,
    officialUsdLabel: '$20/mo (~৳2,500)',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: 'Special Offer · Best Seller',
    soldCountLabel: '',
    bannerSubtitle: 'Instant Official Activation',
    shortDescription: '',
    fullDescription: '',
    features: [
      '100% Official Activation on Personal Account',
      'Instant 5–15 Minute Delivery on Gmail & WhatsApp',
      'Full Validity Replacement Warranty',
    ],
    deliverables: [
      'Direct Official Access on Your Personal Email',
      'Full Replacement Warranty Certificate',
      '24/7 Priority WhatsApp Support',
    ],
    deliveryTime: '5–15 Min Delivery',
    warrantyText: '100% Full Validity Guarantee',
  };

  const [draftProduct, setDraftProduct] = useState<Product>(emptyProductDraft);
  const [featuresText, setFeaturesText] = useState(
    emptyProductDraft.features.join('\n')
  );
  const [deliverablesText, setDeliverablesText] = useState(
    (emptyProductDraft.deliverables || []).join('\n')
  );

  // Store Settings state
  const [draftConfig, setDraftConfig] = useState<StoreConfig>(storeConfig);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 3500);
  };

  // Analytics calculations
  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status === 'Activated' || o.status === 'Processing')
      .reduce((sum, o) => sum + Number(o.amountBdt || 0), 0);
    const pendingRevenue = orders
      .filter((o) => o.status === 'Pending Verification')
      .reduce((sum, o) => sum + Number(o.amountBdt || 0), 0);
    const activatedCount = orders.filter((o) => o.status === 'Activated').length;
    const pendingCount = orders.filter(
      (o) => o.status === 'Pending Verification'
    ).length;
    const bkashOrders = orders.filter((o) => o.paymentMethod === 'bkash');
    const nagadOrders = orders.filter((o) => o.paymentMethod === 'nagad');
    const inStockProductsList = products.filter(
      (p) => p.inStock && (p.stockQuantity ?? 50) > 0
    );
    const outOfStockProductsList = products.filter(
      (p) => !p.inStock || (p.stockQuantity ?? 50) <= 0
    );
    const lowStockProductsList = products.filter(
      (p) => p.inStock && (p.stockQuantity ?? 50) > 0 && (p.stockQuantity ?? 50) <= 10
    );
    const totalAvailableUnits = products.reduce(
      (sum, p) => sum + (p.inStock ? Math.max(0, Number(p.stockQuantity ?? 50)) : 0),
      0
    );

    return {
      totalRevenue,
      pendingRevenue,
      activatedCount,
      pendingCount,
      totalOrders: orders.length,
      bkashCount: bkashOrders.length,
      nagadCount: nagadOrders.length,
      inStockProducts: inStockProductsList.length,
      outOfStockProducts: outOfStockProductsList.length,
      lowStockProducts: lowStockProductsList.length,
      totalAvailableUnits,
    };
  }, [orders, products]);

  const filteredInventoryProducts = useMemo(() => {
    return products.filter((p) => {
      const qty = typeof p.stockQuantity === 'number' ? p.stockQuantity : p.inStock ? 50 : 0;
      const isAvail = p.inStock && qty > 0;
      const isLow = isAvail && qty <= 10;

      const matchesStatus =
        inventoryStatusFilter === 'all' ||
        (inventoryStatusFilter === 'available' && isAvail) ||
        (inventoryStatusFilter === 'low-stock' && isLow) ||
        (inventoryStatusFilter === 'out-of-stock' && !isAvail);

      const matchesCat =
        inventoryCategoryFilter === 'all' || p.category === inventoryCategoryFilter;

      const q = inventorySearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);

      return matchesStatus && matchesCat && matchesQ;
    });
  }, [products, inventoryStatusFilter, inventoryCategoryFilter, inventorySearch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        productCategoryFilter === 'all' || p.category === productCategoryFilter;
      const q = productSearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [products, productCategoryFilter, productSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        o.orderId.toLowerCase().includes(q) ||
        o.trxId.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const handleOpenNewProduct = () => {
    const fresh: Product = {
      ...emptyProductDraft,
      id: `prod-${Date.now().toString().slice(-5)}`,
      slug: `product-${Date.now().toString().slice(-5)}`,
    };
    setDraftProduct(fresh);
    setFeaturesText(fresh.features.join('\n'));
    setDeliverablesText((fresh.deliverables || []).join('\n'));
    setIsProductFormOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setDraftProduct({ ...prod });
    setFeaturesText(prod.features.join('\n'));
    setDeliverablesText((prod.deliverables || []).join('\n'));
    setIsProductFormOpen(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    setErrorBanner(null);
    try {
      const compressedDataUrl = await compressBannerImageToDataUrl(file);
      setDraftProduct((prev) => ({
        ...prev,
        imageUrl: compressedDataUrl,
      }));
      showToast('ইমেজ সফলভাবে অপ্টিমাইজ ও যুক্ত হয়েছে!');
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'ইমেজ আপলোড করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSaveDraftProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!draftProduct.name.trim()) {
      setErrorBanner('অনুগ্রহ করে প্রোডাক্টের নাম লিখুন।');
      return;
    }

    const parsedFeatures = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 10);

    const parsedDeliverables = deliverablesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 10);

    const matchedCat = CATEGORY_OPTIONS.find(
      (c) => c.value === draftProduct.category
    );

    const cleanStockQty = Math.max(
      0,
      Math.floor(Number(draftProduct.stockQuantity ?? 50) || 0)
    );

    const finalProduct: Product = {
      ...draftProduct,
      name: draftProduct.name.trim(),
      slug:
        draftProduct.slug.trim().replace(/[^a-zA-Z0-9_-]/g, '-') ||
        `prod-${Date.now()}`,
      categoryLabel: matchedCat ? matchedCat.label : draftProduct.categoryLabel,
      priceBdt: Math.max(0, Number(draftProduct.priceBdt) || 0),
      originalPriceBdt: Math.max(
        Number(draftProduct.priceBdt) || 0,
        Number(draftProduct.originalPriceBdt) || 0
      ),
      stockQuantity: cleanStockQty,
      inStock: cleanStockQty > 0 ? draftProduct.inStock : false,
      shortDescription:
        draftProduct.shortDescription.trim() || draftProduct.name.trim(),
      fullDescription:
        draftProduct.fullDescription.trim() ||
        draftProduct.shortDescription.trim() ||
        draftProduct.name.trim(),
      features:
        parsedFeatures.length > 0
          ? parsedFeatures
          : ['100% Official Verified Access'],
      deliverables:
        parsedDeliverables.length > 0 ? parsedDeliverables : undefined,
      soldCountLabel: draftProduct.soldCountLabel?.trim() || undefined,
    };

    try {
      await saveCloudProduct(finalProduct);
      const exists = products.some((p) => p.id === finalProduct.id);
      const nextProducts = exists
        ? products.map((p) => (p.id === finalProduct.id ? finalProduct : p))
        : [finalProduct, ...products];
      onUpdateProducts(nextProducts);
      setIsProductFormOpen(false);
      showToast(`"${finalProduct.name}" ফায়ারবেস ডাটাবেসে লাইভ পাবলিশ হয়েছে!`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'প্রোডাক্ট সেভ করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleQuickSaveProductRow = async (prod: Product) => {
    const edited = inlineEdits[prod.id];
    if (!edited) return;
    setErrorBanner(null);

    const nextQty = Math.max(0, Math.floor(Number(edited.stockQuantity) || 0));
    const updatedProd: Product = {
      ...prod,
      priceBdt: Math.max(0, Number(edited.priceBdt) || 0),
      originalPriceBdt: Math.max(0, Number(edited.originalPriceBdt) || 0),
      soldCountLabel: edited.soldCountLabel.trim() || undefined,
      stockQuantity: nextQty,
      inStock: nextQty > 0 ? true : false,
    };

    try {
      await saveCloudProduct(updatedProd);
      onUpdateProducts(
        products.map((p) => (p.id === prod.id ? updatedProd : p))
      );
      setInlineEdits((prev) => {
        const next = { ...prev };
        delete next[prod.id];
        return next;
      });
      showToast(`"${prod.name}"-এর নতুন দাম, স্টক ও সোল্ড কাউন্ট লাইভ আপডেট হয়েছে!`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'কুইক আপডেট করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleToggleProductStock = async (prod: Product) => {
    const nextInStock = !prod.inStock;
    const currentQty = typeof prod.stockQuantity === 'number' ? prod.stockQuantity : 50;
    const updatedProd: Product = {
      ...prod,
      inStock: nextInStock,
      stockQuantity: nextInStock ? (currentQty > 0 ? currentQty : 25) : 0,
    };
    try {
      await saveCloudProduct(updatedProd);
      onUpdateProducts(
        products.map((p) => (p.id === prod.id ? updatedProd : p))
      );
      showToast(
        `"${prod.name}" এখন ${
          updatedProd.inStock
            ? `Available (${updatedProd.stockQuantity} in stock)`
            : 'Out of Stock (0)'
        } করা হয়েছে!`
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'স্টক আপডেট করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleUpdateStockQuantity = async (
    prod: Product,
    newQuantity: number
  ) => {
    setErrorBanner(null);
    const cleanQty = Math.max(0, Math.min(1000000, Math.floor(Number(newQuantity) || 0)));
    const updatedProd: Product = {
      ...prod,
      stockQuantity: cleanQty,
      inStock: cleanQty > 0,
    };

    try {
      await saveCloudProduct(updatedProd);
      onUpdateProducts(
        products.map((p) => (p.id === prod.id ? updatedProd : p))
      );
      setStockEdits((prev) => {
        const next = { ...prev };
        delete next[prod.id];
        return next;
      });
      showToast(
        `"${prod.name}"-এর স্টক পরিমাণ (${cleanQty}টি) ফায়ারবেসে লাইভ আপডেট হয়েছে!`
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'স্টক পরিমাণ আপডেট করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    try {
      await deleteCloudProduct(prod.id);
      onUpdateProducts(products.filter((p) => p.id !== prod.id));
      showToast(`"${prod.name}" ডিলিট করা হয়েছে।`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'প্রোডাক্ট ডিলিট করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleSyncAllToCloud = async () => {
    setIsSyncingCloud(true);
    setErrorBanner(null);
    try {
      await seedInitialCatalogToCloud(products, storeConfig, orders);
      showToast(
        `সবগুলো (${products.length}টি) প্রোডাক্ট ও সেটিংস ফায়ারবেস ক্লাউডে সিঙ্ক হয়েছে!`
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'ক্লাউড সিঙ্ক করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleClearAllCloudProducts = async () => {
    if (products.length === 0) return;
    setIsSyncingCloud(true);
    setErrorBanner(null);
    try {
      await clearAllCloudProducts(products);
      onUpdateProducts([]);
      showToast('সকল পুরাতন বা ডামি প্রোডাক্ট ফায়ারবেস ডাটাবেস থেকে মুছে ফেলা হয়েছে!');
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'প্রোডাক্ট ক্লিয়ার করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleUpdateOrderStatus = async (
    order: OrderRecord,
    newStatus: OrderStatus
  ) => {
    setErrorBanner(null);
    const customNote =
      editingOrderNotes[order.orderId] !== undefined
        ? editingOrderNotes[order.orderId]
        : newStatus === 'Activated'
        ? 'আপনার অর্ডার সফলভাবে ভেরিফাই ও অ্যাক্টিভ করা হয়েছে! আপনার Gmail এবং WhatsApp চেক করুন।'
        : order.activationNote;

    const updatedOrder: OrderRecord = {
      ...order,
      status: newStatus,
      activationNote: customNote,
    };

    try {
      await updateCloudOrder(updatedOrder);
      onUpdateOrders(
        orders.map((o) => (o.orderId === order.orderId ? updatedOrder : o))
      );

      // Automatically decrement available stock by 1 when an order is newly Activated
      if (newStatus === 'Activated' && order.status !== 'Activated') {
        const matchedProd = products.find(
          (p) => p.id === order.productId || p.slug === order.productSlug
        );
        if (matchedProd) {
          const currentQty =
            typeof matchedProd.stockQuantity === 'number'
              ? matchedProd.stockQuantity
              : 50;
          const nextQty = Math.max(0, currentQty - 1);
          const updatedProd: Product = {
            ...matchedProd,
            stockQuantity: nextQty,
            inStock: nextQty > 0,
          };
          await saveCloudProduct(updatedProd);
          onUpdateProducts(
            products.map((p) => (p.id === matchedProd.id ? updatedProd : p))
          );
        }
      }

      showToast(`Order ${order.orderId} এখন "${newStatus}" হিসেবে আপডেট হয়েছে!`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'অর্ডার আপডেট করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    try {
      const updatedConfig: StoreConfig = {
        ...draftConfig,
        coAdminEmails: storeConfig.coAdminEmails || [],
      };
      await saveCloudStoreConfig(updatedConfig);
      onUpdateStoreConfig(updatedConfig);
      showToast('স্টোর পেমেন্ট নম্বর ও সোশ্যাল লিংক ফায়ারবেসে সেভ হয়েছে!');
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'সেটিংস সেভ করতে সমস্যা হয়েছে।'
      );
    }
  };

  const handleInviteCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    const cleanEmail = newCoAdminEmail.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorBanner('অনুগ্রহ করে সঠিক Gmail অ্যাড্রেস লিখুন (যেমন: example@gmail.com)।');
      return;
    }

    if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
      setErrorBanner('এই জিমেইলটি ইতিমধ্যে Super Admin হিসেবে সেট করা আছে।');
      return;
    }

    const currentCoAdmins = (storeConfig.coAdminEmails || []).map((em) =>
      em.trim().toLowerCase()
    );

    if (currentCoAdmins.includes(cleanEmail)) {
      setErrorBanner('এই জিমেইলটি ইতিমধ্যে Co-Admin লিস্টে যুক্ত করা আছে।');
      return;
    }

    if (currentCoAdmins.length >= 10) {
      setErrorBanner('সর্বোচ্চ ১০ জন Co-Admin যুক্ত করা যাবে।');
      return;
    }

    setIsSavingCoAdmin(true);
    const updatedCoAdmins = [...currentCoAdmins, cleanEmail];
    const updatedConfig: StoreConfig = {
      ...storeConfig,
      coAdminEmails: updatedCoAdmins,
    };

    try {
      await saveCloudStoreConfig(updatedConfig);
      onUpdateStoreConfig(updatedConfig);
      setDraftConfig(updatedConfig);
      setNewCoAdminEmail('');
      showToast(
        `"${cleanEmail}" সফলভাবে Full Access Co-Admin হিসেবে যুক্ত হয়েছে!`
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Co-Admin যুক্ত করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsSavingCoAdmin(false);
    }
  };

  const handleRemoveCoAdmin = async (emailToRemove: string) => {
    setErrorBanner(null);
    setIsSavingCoAdmin(true);
    const updatedCoAdmins = (storeConfig.coAdminEmails || []).filter(
      (em) => em.trim().toLowerCase() !== emailToRemove.trim().toLowerCase()
    );
    const updatedConfig: StoreConfig = {
      ...storeConfig,
      coAdminEmails: updatedCoAdmins,
    };

    try {
      await saveCloudStoreConfig(updatedConfig);
      onUpdateStoreConfig(updatedConfig);
      setDraftConfig(updatedConfig);
      showToast(`"${emailToRemove}"-কে Co-Admin লিস্ট থেকে রিমুভ করা হয়েছে।`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Co-Admin রিমুভ করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsSavingCoAdmin(false);
    }
  };

  const publicOrigin =
    typeof window !== 'undefined' && window.location.origin.includes('ais-dev-')
      ? window.location.origin.replace('ais-dev-', 'ais-pre-')
      : typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-pobe5erqwh767chyz6f64g-86135183385.asia-southeast1.run.app';
  const adminPortalInviteUrl = `${publicOrigin}/?admin=1`;

  const handleCopyInviteUrl = () => {
    navigator.clipboard.writeText(adminPortalInviteUrl);
    setCopiedInviteLink(true);
    showToast('Co-Admin Direct Dashboard Link কপি করা হয়েছে!');
    setTimeout(() => setCopiedInviteLink(false), 2500);
  };

  const handleCopyDeployValue = (key: string, value: string, label: string) => {
    navigator.clipboard.writeText(value);
    setCopiedDeployKey(key);
    showToast(`${label} ক্লিপবোর্ডে কপি করা হয়েছে!`);
    setTimeout(() => setCopiedDeployKey(null), 2200);
  };

  const handleDirectAdminUnlock = (emailToVerify: string) => {
    const clean = emailToVerify.trim().toLowerCase();
    const isAllowed = isEmailAuthorizedAdmin(clean, storeConfig.coAdminEmails);
    if (!isAllowed) {
      setErrorBanner(
        `এই জিমেইলটি ("${clean || 'খালি'}") অনুমোদিত Super Admin বা Co-Admin লিস্টে নেই। শুধুমাত্র ${ADMIN_EMAIL} বা ইনভাইটেড Co-Admin জিমেইল ব্যবহার করুন।`
      );
      return;
    }
    if (currentUser && !isEmailAuthorizedAdmin(currentUser.email, storeConfig.coAdminEmails)) {
      signOut(auth).catch(() => {});
    }
    setErrorBanner(null);
    setStoredAdminEmail(clean);
    setLocalAdminEmail(clean);
    onAdminSessionChange?.(clean);
  };

  const handleGoogleOrDirectSignIn = async () => {
    setErrorBanner(null);
    try {
      const res = await signInAdminWithGoogle();
      const signedEmail = res.user?.email;
      if (signedEmail && isEmailAuthorizedAdmin(signedEmail, storeConfig.coAdminEmails)) {
        setStoredAdminEmail(signedEmail);
        setLocalAdminEmail(signedEmail);
        onAdminSessionChange?.(signedEmail);
      } else if (signedEmail) {
        setErrorBanner(
          `আপনি "${signedEmail}" দিয়ে Google Sign-In করেছেন, কিন্তু Admin অ্যাক্সেস শুধুমাত্র "${ADMIN_EMAIL}"-এর জন্য। নিচের Unlock বাটনে ক্লিক করুন অথবা ${ADMIN_EMAIL} দিয়ে সাইন-ইন করুন।`
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const targetEmail =
        directEmailInput &&
        isEmailAuthorizedAdmin(directEmailInput, storeConfig.coAdminEmails)
          ? directEmailInput
          : ADMIN_EMAIL;
      handleDirectAdminUnlock(targetEmail);
      if (msg.includes('unauthorized-domain')) {
        showToast(
          'Owner Dashboard আনলক হয়েছে! Google Popup ব্যবহারের জন্য Firebase Authentication > Authorized Domains-এ toolfinia.vercel.app যোগ করুন।'
        );
      }
    }
  };

  // Unauthorized or signed-out gate
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-[#FAF9F6]">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.06)] p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#FFF0EB] border border-[#FFD8C7] text-[#FF4D1C] flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-1">
              FIREBASE ADMIN SECURITY GATE
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-950">
              {storeConfig.brandName} Admin Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              এই অ্যাডমিন প্যানেলটি শুধুমাত্র অনুমোদিত Super Admin (
              <strong className="font-mono-tabular text-slate-800">
                {ADMIN_EMAIL}
              </strong>
              ) এবং ইনভাইটেড Co-Admin জিমেইলগুলোর জন্য সংরক্ষিত।
            </p>
          </div>

          {errorBanner && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {errorBanner}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleDirectAdminUnlock(directEmailInput);
            }}
            className="space-y-3 text-left"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Admin / Co-Admin Gmail Address
              </label>
              <input
                type="email"
                value={directEmailInput}
                onChange={(e) => setDirectEmailInput(e.target.value)}
                placeholder={ADMIN_EMAIL}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF4D1C]/25 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Unlock Owner Admin Dashboard</span>
            </button>

            <button
              type="button"
              onClick={handleGoogleOrDirectSignIn}
              className="w-full py-3 px-6 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Sign In with Google Popup (Cloud Sync)</span>
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="w-full py-3 px-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>মূল ওয়েবসাইটে ফিরে যান</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Top Admin Command Bar */}
      <div className="bg-[#111318] text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FF4D1C] text-white flex items-center justify-center font-bold shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  {storeConfig.brandName} — Firebase Admin Command Center
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                  Live Cloud Synced
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono-tabular mt-0.5">
                Admin: {effectiveAdminEmail || ADMIN_EMAIL} · {products.length}{' '}
                Products · {orders.length} Orders
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyInviteUrl}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy Direct Co-Admin Dashboard Link"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>
                {copiedInviteLink ? 'Link Copied!' : 'Copy Co-Admin Link'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSyncAllToCloud}
              disabled={isSyncingCloud}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`}
              />
              <span>
                {isSyncingCloud ? 'Syncing...' : 'Sync All to Cloud'}
              </span>
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="px-4 py-2.5 rounded-xl bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Live Website</span>
            </button>

            <button
              type="button"
              onClick={() => {
                signOutAdmin();
                setLocalAdminEmail(null);
                onAdminSessionChange?.(null);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-slate-300 hover:text-rose-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Status Toast & Error Banner */}
        {statusToast && (
          <div className="p-4 rounded-2xl bg-emerald-950 text-emerald-200 border border-emerald-700/60 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold shadow-md">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusToast(null)}
              className="text-emerald-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold flex items-center justify-between gap-3">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-rose-500 hover:text-rose-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Executive KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <div className="text-xs font-bold text-slate-500">
              Total Verified Revenue
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-950 mt-1">
              ৳{stats.totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-700 mt-1">
              {stats.activatedCount} Activated Orders
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <div className="text-xs font-bold text-slate-500">
              Pending TrxID Verification
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-[#FF4D1C] mt-1">
              {stats.pendingCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1 font-mono-tabular">
              Pending Value: ৳{stats.pendingRevenue.toLocaleString()}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <div className="text-xs font-bold text-slate-500">
              Available Stock &amp; Units
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-slate-950 mt-1">
              {stats.inStockProducts}/{products.length}{' '}
              <span className="text-sm font-bold text-emerald-700">
                ({stats.totalAvailableUnits} Units)
              </span>
            </div>
            <div className="text-[11px] font-semibold text-emerald-700 mt-1">
              {stats.lowStockProducts > 0
                ? `${stats.lowStockProducts} Low Stock · ${stats.outOfStockProducts} Out of Stock`
                : 'All Products Well Stocked'}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <div className="text-xs font-bold text-slate-500">
              bKash vs Nagad Split
            </div>
            <div className="text-lg sm:text-xl font-extrabold font-mono-tabular text-slate-950 mt-1.5 flex items-center gap-3">
              <span className="text-[#E2136E]">bKash: {stats.bkashCount}</span>
              <span className="text-slate-300">|</span>
              <span className="text-[#F7941D]">Nagad: {stats.nagadCount}</span>
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1">
              Direct Send Money Checkout
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-white border border-slate-200/90 rounded-2xl shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Products &amp; Image Upload ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'inventory'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>
                Stock &amp; Available Inventory ({stats.totalAvailableUnits} Units)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Order Verification ({orders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('claude-landing')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'claude-landing'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Claude Landing Page</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Sales &amp; Revenue Analytics</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('admins')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'admins'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>
                Team &amp; Co-Admin Invite (
                {1 + (storeConfig.coAdminEmails?.length || 0)})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#FF4D1C] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Payment Numbers &amp; Social Links</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenNewProduct}
            className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#FF4D1C]" />
            <span>+ নতুন প্রোডাক্ট পাবলিশ করুন</span>
          </button>
        </div>

        {/* ==================== TAB 1: PRODUCTS, IMAGE UPLOAD & PRICE MANAGER ==================== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Add / Edit Product Modal Form */}
            {isProductFormOpen && (
              <div className="rounded-3xl bg-white border-2 border-[#FF4D1C]/40 shadow-xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#FF4D1C]">
                      LIVE FIREBASE PRODUCT STUDIO
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                      প্রোডাক্ট পাবলিশ, ইমেজ আপলোড ও এডিট করুন
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsProductFormOpen(false)}
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleSaveDraftProduct}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                >
                  {/* Left 7 Cols: Product Fields */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Product Title (প্রোডাক্টের নাম) *
                        </label>
                        <input
                          type="text"
                          required
                          value={draftProduct.name}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              name: e.target.value,
                            })
                          }
                          placeholder="e.g. Lovable (লাভএবল) — 12 Months Plan"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Category (ক্যাটাগরি) *
                        </label>
                        <select
                          value={draftProduct.category}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              category: e.target
                                .value as Exclude<ProductCategory, 'all'>,
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-[#FF4D1C]"
                        >
                          {CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Offer Price (৳) *
                        </label>
                        <input
                          type="number"
                          required
                          value={draftProduct.priceBdt}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              priceBdt: Number(e.target.value),
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Regular Price (৳) *
                        </label>
                        <input
                          type="number"
                          required
                          value={draftProduct.originalPriceBdt}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              originalPriceBdt: Number(e.target.value),
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Available Stock (স্টক) *
                        </label>
                        <input
                          type="number"
                          min={0}
                          required
                          value={draftProduct.stockQuantity ?? 50}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value));
                            setDraftProduct({
                              ...draftProduct,
                              stockQuantity: val,
                              inStock: val > 0,
                            });
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular font-bold text-emerald-700 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Sold Badge (সেল সংখ্যা)
                        </label>
                        <input
                          type="text"
                          value={draftProduct.soldCountLabel || ''}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              soldCountLabel: e.target.value,
                            })
                          }
                          placeholder="e.g. 844 Sold"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Validity (মেয়াদ)
                        </label>
                        <input
                          type="text"
                          value={draftProduct.validity}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              validity: e.target.value,
                            })
                          }
                          placeholder="১২ মাসের প্ল্যান"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Kicker Tag (কার্ডের উপরের ট্যাগ)
                        </label>
                        <input
                          type="text"
                          value={draftProduct.kickerTag || ''}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              kickerTag: e.target.value,
                            })
                          }
                          placeholder="১২ মাসের প্ল্যান · ৩০০ ক্রেডিট"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Delivery Time &amp; Warranty
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={draftProduct.deliveryTime}
                            onChange={(e) =>
                              setDraftProduct({
                                ...draftProduct,
                                deliveryTime: e.target.value,
                              })
                            }
                            placeholder="5–15 Min Delivery"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                          />
                          <input
                            type="text"
                            value={draftProduct.warrantyText}
                            onChange={(e) =>
                              setDraftProduct({
                                ...draftProduct,
                                warrantyText: e.target.value,
                              })
                            }
                            placeholder="Full Warranty"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Short Description (কার্ডের সংক্ষিপ্ত বিবরণ) *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={draftProduct.shortDescription}
                        onChange={(e) =>
                          setDraftProduct({
                            ...draftProduct,
                            shortDescription: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Full Product Description (প্রোডাক্ট পেজের বিস্তারিত বিবরণ)
                      </label>
                      <textarea
                        rows={3}
                        value={draftProduct.fullDescription}
                        onChange={(e) =>
                          setDraftProduct({
                            ...draftProduct,
                            fullDescription: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Bullet Features (প্রতি লাইনে ১টি করে ফিচার)
                        </label>
                        <textarea
                          rows={4}
                          value={featuresText}
                          onChange={(e) => setFeaturesText(e.target.value)}
                          placeholder="প্রতি লাইনে একটি করে ফিচার লিখুন..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Instant Deliverables (কাস্টমার যা যা পাবে - প্রতি লাইনে ১টি)
                        </label>
                        <textarea
                          rows={4}
                          value={deliverablesText}
                          onChange={(e) => setDeliverablesText(e.target.value)}
                          placeholder="প্রতি লাইনে একটি করে ডেলিভারেবল লিখুন..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right 5 Cols: Image Upload Studio + Live Card Preview */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-[#FF4D1C]" />
                          <span>Product Card Image Upload</span>
                        </label>
                        {draftProduct.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftProduct({ ...draftProduct, imageUrl: '' })
                            }
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove Image
                          </button>
                        )}
                      </div>

                      {/* Upload from device button */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingImage}
                        className="w-full py-3.5 px-4 rounded-2xl border-2 border-dashed border-[#FF4D1C]/50 bg-[#FFF0EB]/50 hover:bg-[#FFF0EB] text-[#FF4D1C] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>
                          {isUploadingImage
                            ? 'Optimizing Image...'
                            : 'Upload Card Banner Image from Device'}
                        </span>
                      </button>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Or Paste Direct Image URL / Local Path:
                        </label>
                        <input
                          type="text"
                          value={draftProduct.imageUrl || ''}
                          onChange={(e) =>
                            setDraftProduct({
                              ...draftProduct,
                              imageUrl: e.target.value,
                            })
                          }
                          placeholder="/assets/aistudio/... or https://..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      {/* Live Card Preview */}
                      <div>
                        <div className="text-[11px] font-bold text-slate-500 mb-2">
                          Live Storefront Card Preview:
                        </div>
                        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                          <ProductVisualBanner product={draftProduct} compact />
                          <div className="p-4">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] font-bold text-[#FF4D1C] truncate">
                                {draftProduct.kickerTag || draftProduct.categoryLabel}
                              </span>
                              <span className="text-[10px] font-extrabold font-mono-tabular px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {draftProduct.soldCountLabel || '350+ Sold'}
                              </span>
                            </div>
                            <div className="font-display font-extrabold text-sm text-slate-950 truncate">
                              {draftProduct.name || 'Product Title Preview'}
                            </div>
                            <div className="mt-2 pt-2 border-t border-slate-100 flex items-baseline gap-2 font-mono-tabular">
                              <span className="text-lg font-extrabold text-slate-950">
                                ৳{Number(draftProduct.priceBdt || 0).toLocaleString()}
                              </span>
                              <span className="text-xs text-slate-400 line-through">
                                ৳{Number(draftProduct.originalPriceBdt || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="submit"
                        className="flex-1 py-3.5 px-6 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF4D1C]/25 transition-all cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>Publish to Live Website</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsProductFormOpen(false)}
                        className="py-3.5 px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Product Filter & Quick-Edit Table */}
            <div className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-950">
                    All Storefront Products — Quick Price, Sold Count &amp; Image Manager
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    যেকোনো প্রোডাক্টের দাম (৳), সোল্ড কাউন্ট (`844 Sold`) সরাসরি নিচের বক্সে পরিবর্তন করে Save চাপুন অথবা Edit-এ ক্লিক করে নতুন ইমেজ আপলোড করুন।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search product..."
                      className="pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                    />
                  </div>

                  <select
                    value={productCategoryFilter}
                    onChange={(e) =>
                      setProductCategoryFilter(e.target.value as ProductCategory)
                    }
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white focus:outline-none focus:border-[#FF4D1C]"
                  >
                    <option value="all">All Categories ({products.length})</option>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  {products.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllCloudProducts}
                      disabled={isSyncingCloud}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title="Delete all products from Firestore"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear All ({products.length})</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4">Product &amp; Banner</th>
                      <th className="py-3.5 px-3">Category</th>
                      <th className="py-3.5 px-3">Offer Price (৳)</th>
                      <th className="py-3.5 px-3">Regular (৳)</th>
                      <th className="py-3.5 px-3">Sold Badge</th>
                      <th className="py-3.5 px-3">Stock Qty &amp; Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-12 px-4 text-center text-sm text-slate-500"
                        >
                          এখনও কোনো প্রোডাক্ট নেই। উপরে &ldquo;+ নতুন প্রোডাক্ট পাবলিশ করুন&rdquo; বাটনে ক্লিক করে নতুন প্রোডাক্ট ও ইমেজ যুক্ত করুন।
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((prod) => {
                        const defaultQty =
                          typeof prod.stockQuantity === 'number'
                            ? prod.stockQuantity
                            : prod.inStock
                            ? 50
                            : 0;
                        const editState = inlineEdits[prod.id] || {
                          priceBdt: prod.priceBdt,
                          originalPriceBdt: prod.originalPriceBdt,
                          soldCountLabel: prod.soldCountLabel || '',
                          stockQuantity: defaultQty,
                        };
                        const isDirty = Boolean(inlineEdits[prod.id]);

                      return (
                        <tr
                          key={prod.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <div className="w-16 h-10 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                                {prod.imageUrl ? (
                                  <img
                                    src={prod.imageUrl}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-white/70">
                                    Theme
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-950 truncate max-w-[220px]">
                                  {prod.name}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {prod.validity}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3">
                            <span className="text-xs font-semibold text-slate-600">
                              {prod.categoryLabel}
                            </span>
                          </td>

                          <td className="py-3.5 px-3">
                            <input
                              type="number"
                              value={editState.priceBdt}
                              onChange={(e) =>
                                setInlineEdits({
                                  ...inlineEdits,
                                  [prod.id]: {
                                    ...editState,
                                    priceBdt: Number(e.target.value),
                                  },
                                })
                              }
                              className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono-tabular font-bold text-slate-950 text-xs focus:outline-none focus:border-[#FF4D1C]"
                            />
                          </td>

                          <td className="py-3.5 px-3">
                            <input
                              type="number"
                              value={editState.originalPriceBdt}
                              onChange={(e) =>
                                setInlineEdits({
                                  ...inlineEdits,
                                  [prod.id]: {
                                    ...editState,
                                    originalPriceBdt: Number(e.target.value),
                                  },
                                })
                              }
                              className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono-tabular text-slate-600 text-xs focus:outline-none focus:border-[#FF4D1C]"
                            />
                          </td>

                          <td className="py-3.5 px-3">
                            <input
                              type="text"
                              value={editState.soldCountLabel}
                              onChange={(e) =>
                                setInlineEdits({
                                  ...inlineEdits,
                                  [prod.id]: {
                                    ...editState,
                                    soldCountLabel: e.target.value,
                                  },
                                })
                              }
                              className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono-tabular text-emerald-700 font-bold text-xs focus:outline-none focus:border-[#FF4D1C]"
                            />
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                value={editState.stockQuantity}
                                onChange={(e) =>
                                  setInlineEdits({
                                    ...inlineEdits,
                                    [prod.id]: {
                                      ...editState,
                                      stockQuantity: Math.max(
                                        0,
                                        Number(e.target.value)
                                      ),
                                    },
                                  })
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono-tabular font-bold text-slate-950 text-xs focus:outline-none focus:border-[#FF4D1C]"
                              />
                              <button
                                type="button"
                                onClick={() => handleToggleProductStock(prod)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                                  prod.inStock && defaultQty > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {prod.inStock && defaultQty > 0
                                  ? 'Available'
                                  : 'Out of Stock'}
                              </button>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {isDirty && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickSaveProductRow(prod)}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Save className="w-3 h-3" />
                                  <span>Save</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenEditProduct(prod)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#FFF0EB] text-slate-700 hover:text-[#FF4D1C] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit / Image</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 1B: LIVE STOCK & AVAILABLE INVENTORY TRACKER ==================== */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {/* Top Inventory Overview Banner */}
            <div className="rounded-3xl bg-[#111318] text-white p-6 sm:p-8 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF4D1C]/20 border border-[#FF4D1C]/40 text-[#FF4D1C] text-xs font-extrabold uppercase tracking-wider">
                  <Boxes className="w-3.5 h-3.5" />
                  <span>LIVE STOCK &amp; INVENTORY COMMAND CENTER</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  কোন কোন প্রোডাক্ট স্টকে অ্যাভেইলেবল আছে এবং কতটুকু স্টক আছে
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  এখানে আপনি এবং আপনার ইনভাইটেড Co-Admin টিম মেম্বাররা রিয়েল-টাইমে দেখতে ও নিয়ন্ত্রণ করতে পারবেন আমাদের কাছে মোট কতগুলো প্রোডাক্ট আছে, কোন প্রোডাক্টের কত ইউনিট (Stock Quantity) অ্যাভেইলেবল আছে এবং কোন প্রোডাক্ট রিস্টক করা প্রয়োজন।
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0 font-mono-tabular">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                  <div className="text-[11px] text-slate-400 font-semibold">
                    Total Catalog
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-0.5">
                    {products.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Products</div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-center">
                  <div className="text-[11px] text-emerald-300 font-semibold">
                    Available Now
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">
                    {stats.inStockProducts}
                  </div>
                  <div className="text-[10px] text-emerald-200">In Stock</div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FF4D1C]/15 border border-[#FF4D1C]/30 text-center">
                  <div className="text-[11px] text-orange-300 font-semibold">
                    Total Units
                  </div>
                  <div className="text-2xl font-extrabold text-[#FF4D1C] mt-0.5">
                    {stats.totalAvailableUnits}
                  </div>
                  <div className="text-[10px] text-orange-200">Available Qty</div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-center">
                  <div className="text-[11px] text-amber-300 font-semibold">
                    Low / Out
                  </div>
                  <div className="text-2xl font-extrabold text-amber-400 mt-0.5">
                    {stats.lowStockProducts} / {stats.outOfStockProducts}
                  </div>
                  <div className="text-[10px] text-amber-200">Low / Out</div>
                </div>
              </div>
            </div>

            {/* Category-by-Category Stock Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {CATEGORY_OPTIONS.map((cat) => {
                const catProds = products.filter((p) => p.category === cat.value);
                const availProds = catProds.filter(
                  (p) => p.inStock && (p.stockQuantity ?? 50) > 0
                );
                const totalCatUnits = catProds.reduce(
                  (sum, p) =>
                    sum +
                    (p.inStock ? Math.max(0, Number(p.stockQuantity ?? 50)) : 0),
                  0
                );
                const isSelected = inventoryCategoryFilter === cat.value;

                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() =>
                      setInventoryCategoryFilter(
                        isSelected ? 'all' : cat.value
                      )
                    }
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF0EB] border-[#FF4D1C] shadow-xs'
                        : 'bg-white border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[11px] font-extrabold text-slate-900 truncate">
                      {cat.label}
                    </div>
                    <div className="text-lg font-extrabold font-mono-tabular text-[#FF4D1C] mt-1">
                      {totalCatUnits} <span className="text-xs font-bold text-slate-600">Units</span>
                    </div>
                    <div className="text-[10px] font-semibold text-emerald-700 mt-0.5 font-mono-tabular">
                      {availProds.length}/{catProds.length} Available
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Detailed Product Stock & Quantity Control Table */}
            <div className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-950">
                    প্রোডাক্ট স্টক তালিকা ও অ্যাভেইলেবল পরিমাণ (Shared with All Co-Admins)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    প্রতিটি প্রোডাক্টের বর্তমান স্টক সংখ্যা দেখুন, `-1` / `+1` / `+10` বাটনে ক্লিক করুন অথবা সরাসরি সংখ্যা লিখে Update চাপুন। কোনো অর্ডার Activated হলে অটোমেটিক ১টি স্টক কমে যাবে।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Status Filter Pills */}
                  {(
                    [
                      { id: 'all', label: `All (${products.length})` },
                      {
                        id: 'available',
                        label: `Available (${stats.inStockProducts})`,
                      },
                      {
                        id: 'low-stock',
                        label: `Low Stock ≤10 (${stats.lowStockProducts})`,
                      },
                      {
                        id: 'out-of-stock',
                        label: `Out of Stock (${stats.outOfStockProducts})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setInventoryStatusFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        inventoryStatusFilter === tab.id
                          ? 'bg-slate-950 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      placeholder="Search stock..."
                      className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4">Product Name</th>
                      <th className="py-3.5 px-3">Category &amp; Price</th>
                      <th className="py-3.5 px-3">Availability Status</th>
                      <th className="py-3.5 px-3">Available Quantity (স্টক পরিমাণ)</th>
                      <th className="py-3.5 px-4 text-right">Quick Stock Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {filteredInventoryProducts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-sm text-slate-500"
                        >
                          এই ফিল্টারে কোনো প্রোডাক্ট পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      filteredInventoryProducts.map((prod) => {
                        const actualQty =
                          typeof prod.stockQuantity === 'number'
                            ? prod.stockQuantity
                            : prod.inStock
                            ? 50
                            : 0;
                        const draftQty =
                          stockEdits[prod.id] !== undefined
                            ? stockEdits[prod.id]
                            : actualQty;
                        const isAvail = prod.inStock && actualQty > 0;
                        const isLow = isAvail && actualQty <= 10;
                        const barPct = Math.min(
                          100,
                          Math.round((actualQty / 100) * 100)
                        );

                        return (
                          <tr
                            key={prod.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3 min-w-[210px]">
                                <div className="w-12 h-9 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                                  {prod.imageUrl ? (
                                    <img
                                      src={prod.imageUrl}
                                      alt={prod.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-[9px] font-bold text-white/70">
                                      ITEM
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-950 truncate max-w-[230px]">
                                    {prod.name}
                                  </div>
                                  <div className="text-[11px] text-slate-500 font-mono-tabular">
                                    {prod.validity}
                                    {prod.soldCountLabel ? ` · ${prod.soldCountLabel}` : ''}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-3">
                              <div className="text-xs font-semibold text-slate-700">
                                {prod.categoryLabel}
                              </div>
                              <div className="text-xs font-extrabold font-mono-tabular text-[#FF4D1C]">
                                ৳{prod.priceBdt.toLocaleString()}
                              </div>
                            </td>

                            <td className="py-4 px-3">
                              {isLow ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-extrabold">
                                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                                  <span>Low Stock ({actualQty} left)</span>
                                </span>
                              ) : isAvail ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>Available In Stock</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">
                                  <X className="w-3 h-3 text-rose-600" />
                                  <span>Out of Stock (0)</span>
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-3 min-w-[180px]">
                              <div className="flex items-center justify-between text-xs font-mono-tabular mb-1">
                                <span className="font-extrabold text-slate-950">
                                  {actualQty} Units Available
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    !isAvail
                                      ? 'bg-rose-500'
                                      : isLow
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500'
                                  }`}
                                  style={{ width: `${isAvail ? Math.max(6, barPct) : 0}%` }}
                                />
                              </div>
                            </td>

                            <td className="py-4 px-4 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-1.5 font-mono-tabular">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStockQuantity(
                                      prod,
                                      Math.max(0, actualQty - 1)
                                    )
                                  }
                                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold cursor-pointer"
                                  title="Decrease by 1"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>

                                <input
                                  type="number"
                                  min={0}
                                  value={draftQty}
                                  onChange={(e) =>
                                    setStockEdits({
                                      ...stockEdits,
                                      [prod.id]: Math.max(
                                        0,
                                        Number(e.target.value)
                                      ),
                                    })
                                  }
                                  className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 text-center font-bold text-slate-950 text-xs focus:outline-none focus:border-[#FF4D1C]"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStockQuantity(prod, actualQty + 1)
                                  }
                                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold cursor-pointer"
                                  title="Increase by 1"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStockQuantity(prod, actualQty + 10)
                                  }
                                  className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold cursor-pointer"
                                  title="Add 10 Units"
                                >
                                  +10
                                </button>

                                {stockEdits[prod.id] !== undefined &&
                                  stockEdits[prod.id] !== actualQty && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateStockQuantity(
                                          prod,
                                          stockEdits[prod.id]
                                        )
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Save className="w-3 h-3" />
                                      <span>Update</span>
                                    </button>
                                  )}

                                <button
                                  type="button"
                                  onClick={() => handleToggleProductStock(prod)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                    isAvail
                                      ? 'bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700'
                                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  }`}
                                >
                                  {isAvail ? 'Mark Out' : 'Restock'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: ORDER VERIFICATION DESK ==================== */}
        {activeTab === 'orders' && (
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-display text-lg font-extrabold text-slate-950">
                    bKash &amp; Nagad Order Verification &amp; WhatsApp Delivery Desk
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-pink-50 border border-pink-200 text-[#E2136E] text-xs font-extrabold font-mono-tabular">
                    বিকাশ পারসোনাল (Send Money): {storeConfig.bkashNumber}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  ক্লায়েন্ট <strong>{storeConfig.bkashNumber} (বিকাশ পারসোনাল)</strong> বা নগদে Send Money করলে তার TrxID মিলিয়ে প্রোডাক্টের লিংক/ডিটেইলস বক্সে লিখে <strong>&ldquo;Serve Product on Client&apos;s WhatsApp&rdquo;</strong> বাটনে ক্লিক করুন—সরাসরি ক্লায়েন্টের WhatsApp-এ প্রোডাক্ট সার্ভ হয়ে যাবে।
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID, TrxID, WhatsApp..."
                    className="pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <select
                  value={orderStatusFilter}
                  onChange={(e) =>
                    setOrderStatusFilter(e.target.value as 'all' | OrderStatus)
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white focus:outline-none focus:border-[#FF4D1C]"
                >
                  <option value="all">All Orders ({orders.length})</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Processing">Processing</option>
                  <option value="Activated">Activated</option>
                </select>
              </div>
            </div>

            {!isFirebaseGoogleAdmin && (
              <div className="px-5 sm:px-6 py-4 bg-amber-50 border-b border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-amber-900 leading-relaxed">
                  <strong>Live Cloud Orders Sync:</strong> সব ডিভাইস থেকে রিয়েল-টাইম অর্ডার লিস্ট লোড করতে{' '}
                  <span className="font-mono-tabular font-bold">{ADMIN_EMAIL}</span> দিয়ে Google Sign-In করুন (Vercel ডোমেইন ব্যবহার করলে Firebase Authentication &rarr; Authorized Domains-এ <span className="font-mono-tabular font-bold">toolfinia.vercel.app</span> যুক্ত থাকতে হবে)।
                </div>
                <button
                  type="button"
                  onClick={handleGoogleOrDirectSignIn}
                  className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Connect Google Cloud Orders</span>
                </button>
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center text-sm text-slate-500">
                  কোনো অর্ডার পাওয়া যায়নি। ক্লায়েন্ট ওয়েবসাইট থেকে অর্ডার করলে সাথে সাথে এখানে রিয়েল-টাইমে দেখা যাবে।
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const customDeliveryText =
                    editingOrderNotes[order.orderId] !== undefined
                      ? editingOrderNotes[order.orderId]
                      : order.activationNote || '';

                  const serveWhatsAppUrl = buildAdminServeWhatsAppUrl(
                    order,
                    storeConfig,
                    customDeliveryText
                  );

                  return (
                    <div
                      key={order.orderId}
                      className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="space-y-2.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono-tabular font-extrabold text-sm text-slate-950">
                            {order.orderId}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                              order.status === 'Activated'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : order.status === 'Processing'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-xs font-bold text-[#FF4D1C]">
                            {order.productName} ({order.validity})
                          </span>
                          <span className="font-mono-tabular font-extrabold text-sm text-slate-950">
                            ৳{order.amountBdt.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono-tabular">
                          <span className="px-2.5 py-1 rounded-lg bg-pink-50 border border-pink-200 text-[#E2136E] font-bold">
                            {order.paymentMethod === 'bkash'
                              ? `বিকাশ পারসোনাল (${storeConfig.bkashNumber})`
                              : `Nagad Personal (${storeConfig.nagadNumber})`}
                          </span>
                          <span>
                            Sender Number: <strong className="text-slate-950">{order.senderWalletNumber}</strong>
                          </span>
                          <span>
                            TrxID:{' '}
                            <strong className="text-[#FF4D1C] bg-[#FFF0EB] px-2 py-0.5 rounded">
                              {order.trxId}
                            </strong>
                          </span>
                          <span>Time: {order.createdAt}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                          {order.customerName && (
                            <span>
                              Client Name: <strong className="text-slate-950">{order.customerName}</strong>
                            </span>
                          )}
                          <span>
                            Client WhatsApp:{' '}
                            <strong className="font-mono-tabular text-emerald-700 text-sm">
                              {order.customerPhone}
                            </strong>
                          </span>
                          <span>
                            Delivery Email:{' '}
                            <strong className="text-slate-950">
                              {order.customerEmail}
                            </strong>
                          </span>
                          {order.customerNote && (
                            <span>
                              Note: <strong className="text-slate-900">{order.customerNote}</strong>
                            </span>
                          )}
                        </div>

                        {/* Product Serve Details / Access Link Box */}
                        <div className="pt-1 space-y-1.5">
                          <label className="block text-[11px] font-extrabold text-slate-700">
                            প্রোডাক্ট ডেলিভারি লিংক / অ্যাক্সেস ডিটেইলস লিখুন (যা ক্লায়েন্টের WhatsApp-এ সার্ভ হবে):
                          </label>
                          <textarea
                            rows={2}
                            value={customDeliveryText}
                            onChange={(e) =>
                              setEditingOrderNotes({
                                ...editingOrderNotes,
                                [order.orderId]: e.target.value,
                              })
                            }
                            placeholder="এখানে প্রোডাক্টের Google Drive লিংক, কোর্স অ্যাক্সেস, অথবা অ্যাকাউন্ট ইমেইল/পাসওয়ার্ড লিখুন..."
                            className="w-full max-w-2xl px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:border-[#FF4D1C]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                        {/* Primary 1-Click Activate & Serve Product on Client's WhatsApp Button */}
                        <a
                          href={serveWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (order.status !== 'Activated') {
                              handleUpdateOrderStatus(order, 'Activated');
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md shadow-[#25D366]/20 transition-all cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>
                            ✓ Serve Product on Client&apos;s WhatsApp ({order.customerPhone})
                          </span>
                        </a>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(
                                order,
                                'Pending Verification'
                              )
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              order.status === 'Pending Verification'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            Pending
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(order, 'Processing')
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              order.status === 'Processing'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            Processing
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(order, 'Activated')
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                              order.status === 'Activated'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white'
                            }`}
                          >
                            ✓ Activate Only
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              downloadOfficialOrderReceipt(order, storeConfig)
                            }
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Download Customer Receipt"
                          >
                            <Download className="w-3.5 h-3.5 text-[#FF4D1C]" />
                            <span>Receipt</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: LIVE SALES & REVENUE ANALYTICS ==================== */}
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                Category Breakdown &amp; Catalog Health
              </h3>
              <div className="space-y-3">
                {CATEGORY_OPTIONS.map((cat) => {
                  const count = products.filter(
                    (p) => p.category === cat.value
                  ).length;
                  const avgPrice =
                    count > 0
                      ? Math.round(
                          products
                            .filter((p) => p.category === cat.value)
                            .reduce((s, p) => s + p.priceBdt, 0) / count
                        )
                      : 0;
                  return (
                    <div
                      key={cat.value}
                      className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {cat.label}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Avg Price: ৳{avgPrice.toLocaleString()}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-xs font-extrabold px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-800">
                        {count} Products
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                Revenue &amp; Fulfillment Summary
              </h3>
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-emerald-900">
                      Confirmed &amp; Activated Revenue
                    </div>
                    <div className="text-[11px] text-emerald-700">
                      Orders verified via bKash &amp; Nagad TrxID
                    </div>
                  </div>
                  <div className="text-xl font-extrabold font-mono-tabular text-emerald-800">
                    ৳{stats.totalRevenue.toLocaleString()}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-amber-900">
                      Awaiting TrxID Verification
                    </div>
                    <div className="text-[11px] text-amber-700">
                      {stats.pendingCount} orders pending review
                    </div>
                  </div>
                  <div className="text-xl font-extrabold font-mono-tabular text-amber-800">
                    ৳{stats.pendingRevenue.toLocaleString()}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                  <div className="text-xs font-bold text-slate-900">
                    Active Mobile Banking Numbers
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <BkashBadge />
                    <span className="font-bold text-slate-900">
                      {storeConfig.bkashNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <NagadBadge />
                    <span className="font-bold text-slate-900">
                      {storeConfig.nagadNumber}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: MULTI-ADMIN TEAM & CO-ADMIN INVITE MANAGER ==================== */}
        {activeTab === 'admins' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 6 Cols: Invite New Co-Admin Form & Share Link */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs p-6 sm:p-8 space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF4D1C] mb-1">
                  <UserPlus className="w-4 h-4" />
                  <span>INVITE CO-ADMIN WITH FULL ACCESS</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                  নতুন অ্যাডমিন (Co-Admin) ইনভাইট ও জিমেইল যুক্ত করুন
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  আপনি এখানে আরও ২ জন বা তার বেশি টিম মেম্বারের Gmail অ্যাড্রেস যুক্ত করতে পারবেন। যাকে যুক্ত করবেন তিনি তার নিজের Gmail দিয়ে লগইন করলেই প্রোডাক্ট পাবলিশ, রেট পরিবর্তন, ইমেজ আপলোড এবং অর্ডার ভেরিফিকেশনসহ <strong>১০০% ফুল অ্যাডমিন অ্যাক্সেস</strong> পাবেন।
                </p>
              </div>

              <form onSubmit={handleInviteCoAdmin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Co-Admin Gmail Address (যাকে ফুল অ্যাক্সেস দিতে চান তার জিমেইল লিখুন) *
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={newCoAdminEmail}
                        onChange={(e) => setNewCoAdminEmail(e.target.value)}
                        placeholder="teammate@gmail.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingCoAdmin}
                      className="px-6 py-3 rounded-xl bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-[#FF4D1C]/20 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>
                        {isSavingCoAdmin ? 'Adding...' : 'Grant Full Access'}
                      </span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Direct Admin Login Link for Invited Co-Admins */}
              <div className="p-5 rounded-2xl bg-[#111318] text-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF4D1C]">
                    Direct Admin Login Link for Invited Co-Admins
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                    Instant Google Sign-In
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  জিমেইল অ্যাড করার পর নিচের লিংকটি কপি করে আপনার ইনভাইটেড অ্যাডমিনকে দিন। তিনি এই লিংকে ঢুকে তার Gmail দিয়ে সাইন-ইন করলেই সরাসরি ড্যাশবোর্ডে ঢুকে সবকিছু হ্যান্ডেল করতে পারবেন:
                </p>
                <div className="p-3 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs text-emerald-300 truncate">
                    {adminPortalInviteUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyInviteUrl}
                    className="px-3 py-1.5 rounded-lg bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedInviteLink ? 'Copied!' : 'Copy Invite Link'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Authorized Admins & Permissions List */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                    Authorized Admin Team ({1 + (storeConfig.coAdminEmails?.length || 0)})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    নিচের সকল জিমেইল ফায়ারবেস ডাটাবেস ও ড্যাশবোর্ডে ১০০% ফুল অ্যাক্সেস প্রাপ্ত।
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                  Full Firebase RBAC Active
                </span>
              </div>

              <div className="space-y-3">
                {/* Primary Super Admin Card */}
                <div className="p-4 rounded-2xl bg-[#FFF8F5] border border-[#FFD8C7] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FF4D1C] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular font-extrabold text-sm text-slate-950 truncate">
                          {ADMIN_EMAIL}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#FF4D1C] text-white text-[10px] font-extrabold uppercase">
                          Owner / Super Admin
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        Full Access: Products, Prices, Images, Orders, Team &amp; Settings
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invited Co-Admins List */}
                {(storeConfig.coAdminEmails || []).length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#FAF9F6] border border-dashed border-slate-300 text-center space-y-1.5">
                    <Users className="w-7 h-7 text-slate-400 mx-auto" />
                    <div className="text-xs sm:text-sm font-bold text-slate-700">
                      এখনও কোনো Co-Admin যুক্ত করা হয়নি
                    </div>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      বাম পাশের বক্সে আপনার পার্টনার বা টিম মেম্বারদের Gmail লিখে &ldquo;Grant Full Access&rdquo; বাটনে ক্লিক করুন।
                    </p>
                  </div>
                ) : (
                  (storeConfig.coAdminEmails || []).map((coEmail, idx) => {
                    const waInviteText = `হ্যালো! আপনাকে ${storeConfig.brandName} ওয়েবসাইটের Admin Dashboard-এ Full Access Co-Admin হিসেবে যুক্ত করা হয়েছে। আপনার Gmail (${coEmail}) দিয়ে নিচের লিংকে লগইন করে ড্যাশবোর্ড ম্যানেজ করতে পারবেন:\n${adminPortalInviteUrl}`;
                    return (
                      <div
                        key={coEmail}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-mono-tabular font-extrabold text-xs shrink-0">
                            0{idx + 2}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tabular font-bold text-sm text-slate-950 truncate">
                                {coEmail}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                                Co-Admin · Full Access
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Can publish products, edit prices, upload images &amp; verify orders
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(waInviteText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                            title="Send Invite on WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Send Invite</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleRemoveCoAdmin(coEmail)}
                            disabled={isSavingCoAdmin}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remove Co-Admin Access"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: STORE NUMBERS, SOCIAL LINKS & DEPLOYMENT CHECKLIST ==================== */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveStoreSettings}
              className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 shadow-2xs p-6 sm:p-8 space-y-6"
            >
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-950">
                  Store Payment Numbers &amp; Hidden Social Links
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  এখান থেকে আপনার বিকাশ, নগদ নম্বর এবং ডান পাশের পপআপের WhatsApp, Telegram ও Instagram লিংক পরিবর্তন করলে সাথে সাথে লাইভ ওয়েবসাইটে আপডেট হয়ে যাবে।
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    value={draftConfig.brandName}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, brandName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Support Hotline Display
                  </label>
                  <input
                    type="text"
                    required
                    value={draftConfig.supportPhoneDisplay}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        supportPhoneDisplay: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    bKash Personal Number (Send Money)
                  </label>
                  <input
                    type="text"
                    required
                    value={draftConfig.bkashNumber}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        bkashNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Nagad Personal Number (Send Money)
                  </label>
                  <input
                    type="text"
                    required
                    value={draftConfig.nagadNumber}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        nagadNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    WhatsApp Number (International Format e.g. 8801871138927)
                  </label>
                  <input
                    type="text"
                    required
                    value={draftConfig.whatsappNumber}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Direct WhatsApp Button Link (Optional Custom URL)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.whatsappUrl || ''}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        whatsappUrl: e.target.value,
                      })
                    }
                    placeholder="https://wa.me/8801871138927"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Telegram Popup Button Link
                  </label>
                  <input
                    type="text"
                    value={draftConfig.telegramUrl || ''}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        telegramUrl: e.target.value,
                      })
                    }
                    placeholder="https://t.me/your_channel"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Instagram Popup Button Link
                  </label>
                  <input
                    type="text"
                    value={draftConfig.instagramUrl || ''}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        instagramUrl: e.target.value,
                      })
                    }
                    placeholder="https://www.instagram.com/your_profile"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-3.5 px-7 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-lg shadow-[#FF4D1C]/25 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Settings to Firebase Cloud</span>
              </button>
            </form>

            {/* Right 5 Cols: Vercel Live Deployment & Firebase Cloud Sync Checklist */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FF4D1C] mb-1">
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>LIVE DEPLOYMENT &amp; CLOUD SYNC</span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                    Vercel (toolfinia.vercel.app) আপডেট গাইড
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold whitespace-nowrap">
                  SPA Ready
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900">
                      ১. AI Studio → Export to GitHub (New Repo)
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700">
                      Step 01
                    </span>
                  </div>
                  <p>
                    AI Studio থেকে <strong>Export to GitHub → Create New Repository</strong> সিলেক্ট করে নিচের যেকোনো নামে নতুন রিপোজিটরি তৈরি করুন:
                  </p>
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200">
                    <span className="font-mono-tabular font-bold text-slate-900 truncate">
                      toolfinia-live-updated
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyDeployValue(
                          'repo-name',
                          'toolfinia-live-updated',
                          'Suggested Repository Name'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedDeployKey === 'repo-name' ? 'Copied' : 'Copy'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900">
                      ২. Vercel-এ আগের প্রজেক্ট রিলিংক (Re-link)
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700">
                      Step 02
                    </span>
                  </div>
                  <p>
                    Vercel Dashboard-এ আপনার বর্তমান <strong>toolfinia</strong> প্রজেক্টের <strong>Settings → Git</strong>-এ গিয়ে পুরোনো রিপোজিটরি <strong>Disconnect</strong> করে নতুন রিপোজিটরি <strong>Connect</strong> করুন, তারপর <strong>Redeploy</strong> চাপুন।
                  </p>
                  <a
                    href="https://vercel.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FF4D1C] hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Open Vercel Dashboard</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900">
                      ৩. Firebase Auth Domain &amp; Cloud Sync
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700">
                      Step 03
                    </span>
                  </div>
                  <p>
                    লাইভ ডোমেইনে Google Admin Popup চালাতে Firebase <strong>Authentication → Settings → Authorized domains</strong>-এ নিচের ডোমেইনটি যুক্ত রাখুন:
                  </p>
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200">
                    <span className="font-mono-tabular font-bold text-slate-900 truncate">
                      toolfinia.vercel.app
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyDeployValue(
                          'vercel-domain',
                          'toolfinia.vercel.app',
                          'Live Vercel Domain'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedDeployKey === 'vercel-domain' ? 'Copied' : 'Copy'}
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href="https://console.firebase.google.com/project/gen-lang-client-0379304045/authentication/settings"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-800 hover:text-[#FF4D1C]"
                    >
                      <span>Authorized Domains</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href="https://console.firebase.google.com/project/gen-lang-client-0379304045/firestore/databases/ai-studio-microshopbdpremi-50d1b5dc-d82a-4827-a472-2235777686ee/data?openUpgradeDialog=true"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:underline"
                    >
                      <span>Firestore Quota / Upgrade</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSyncAllToCloud}
                disabled={isSyncingCloud}
                className="w-full py-3 px-5 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`}
                />
                <span>
                  {isSyncingCloud
                    ? 'Syncing Catalog & Stock Out to Cloud...'
                    : 'Sync All Products & Stock Out to Firebase Cloud'}
                </span>
              </button>
            </div>
          </div>
        )}
        {/* ==================== TAB: DEDICATED CLAUDE LANDING PAGE MANAGER ==================== */}
        {activeTab === 'claude-landing' && (
          <AdminClaudeLandingTab
            orders={orders}
            storeConfig={storeConfig}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onOpenClaudeLanding={onOpenClaudeLanding}
            onShowToast={showToast}
          />
        )}
      </div>
    </div>
  );
};
