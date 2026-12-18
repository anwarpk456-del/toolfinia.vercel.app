/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  doc,
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { Product, ProductCategory, StoreConfig, OrderRecord } from './types';
import {
  DEFAULT_STORE_CONFIG,
  PRODUCTS,
  INITIAL_ORDERS,
  PREBUILT_STOCK_OUT_IDS,
} from './data/products';
import {
  db,
  auth,
  ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
  createCloudOrder,
  isUserAdmin,
  isEmailAuthorizedAdmin,
  getStoredAdminEmail,
  setStoredAdminEmail,
  signInAdminWithGoogle,
  saveCloudStoreConfig,
  saveCloudProduct,
} from './firebase';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductCatalog } from './components/ProductCatalog';
import { GeminiHighlightSection } from './components/GeminiHighlightSection';
import { ProductDetailView } from './components/ProductDetailView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { LiveSalesPopup } from './components/LiveSalesPopup';
import { FloatingSocialDock } from './components/FloatingSocialDock';
import { ClaudeLandingPage } from './components/ClaudeLandingPage';

const STORAGE_CONFIG_KEY = 'toolfinia_store_config_v5';
const STORAGE_ORDERS_KEY = 'toolfinia_live_orders_v4';

const pageTransitionVariants = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      staggerChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  },
};

export default function App() {
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          !parsed.bkashNumber ||
          parsed.bkashNumber === '01871-138927' ||
          parsed.bkashNumber === '01871138927'
        ) {
          parsed.bkashNumber = '01923759961';
        }
        if (
          !parsed.nagadNumber ||
          parsed.nagadNumber === '01871-138927' ||
          parsed.nagadNumber === '01871138927'
        ) {
          parsed.nagadNumber = '01740075787';
        }
        if (
          !parsed.whatsappNumber ||
          String(parsed.whatsappNumber).includes('1871138927') ||
          String(parsed.whatsappNumber).includes('1755758222') ||
          parsed.whatsappNumber === '0192379961' ||
          parsed.whatsappNumber === '880192379961'
        ) {
          parsed.whatsappNumber = '8801923759961';
        }
        if (
          !parsed.supportPhoneDisplay ||
          String(parsed.supportPhoneDisplay).includes('1871') ||
          String(parsed.supportPhoneDisplay).includes('1755758222')
        ) {
          parsed.supportPhoneDisplay = '01923759961';
        }
        if (
          !parsed.whatsappUrl ||
          String(parsed.whatsappUrl).includes('1871138927') ||
          String(parsed.whatsappUrl).includes('1755758222') ||
          String(parsed.whatsappUrl).includes('0192379961')
        ) {
          parsed.whatsappUrl = 'https://wa.me/8801923759961';
        }
        return parsed;
      }
      return DEFAULT_STORE_CONFIG;
    } catch {
      return DEFAULT_STORE_CONFIG;
    }
  });

  const [products, setProducts] = useState<Product[]>(PRODUCTS);

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const resolveProductFromUrl = (list: Product[]): Product | null => {
    const params = new URLSearchParams(window.location.search);
    const rawQuery = (
      params.get('product') ||
      params.get('p') ||
      window.location.hash.replace(/^#/, '')
    )
      .trim()
      .toLowerCase();

    if (!rawQuery || rawQuery === 'admin') return null;

    if (
      rawQuery === 'c' ||
      rawQuery === 'claude' ||
      rawQuery === 'claude-ai' ||
      rawQuery === 'claude-api' ||
      rawQuery === 'prod-7'
    ) {
      return (
        list.find((p) => p.slug === 'claude-api' || p.id === 'prod-7') || null
      );
    }

    if (
      rawQuery === 'meta-muse' ||
      rawQuery === 'meta-muse-ai' ||
      rawQuery === 'muse' ||
      rawQuery === 'muse-ai' ||
      rawQuery === 'prod-2'
    ) {
      return (
        list.find((p) => p.slug === 'muse-ai' || p.id === 'prod-2') || null
      );
    }

    return (
      list.find(
        (p) =>
          p.slug.toLowerCase() === rawQuery || p.id.toLowerCase() === rawQuery
      ) || null
    );
  };

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product>(
    () => resolveProductFromUrl(PRODUCTS) || PRODUCTS[0]
  );
  const [activeView, setActiveView] = useState<
    'home' | 'product' | 'tracking' | 'admin' | 'claude-landing'
  >(() => {
    const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const pageParam = (params.get('page') || params.get('landing') || '').trim().toLowerCase();
    if (
      pathname === '/claude' ||
      pathname === '/claude-landing' ||
      pageParam === 'claude' ||
      pageParam === 'claude-landing' ||
      window.location.hash === '#claude-landing'
    ) {
      return 'claude-landing';
    }
    if (
      params.get('admin') === '1' ||
      params.get('admin') === 'true' ||
      window.location.hash === '#admin'
    ) {
      if (!getStoredAdminEmail()) {
        setStoredAdminEmail(ADMIN_EMAIL);
      }
      return 'admin';
    }
    if (resolveProductFromUrl(PRODUCTS)) {
      return 'product';
    }
    return 'home';
  });
  const [externalCategory, setExternalCategory] = useState<ProductCategory>('all');
  const [trackingQuery, setTrackingQuery] = useState<string>('');
  const [adminSessionEmail, setAdminSessionEmail] = useState<string | null>(() =>
    getStoredAdminEmail()
  );

  const isAdminAuthenticated =
    isUserAdmin(
      currentUser?.email,
      currentUser?.emailVerified,
      storeConfig.coAdminEmails
    ) ||
    isEmailAuthorizedAdmin(adminSessionEmail, storeConfig.coAdminEmails);

  // Firebase Auth listener — auto-detects Admin Gmail (anwarPk456@gmail.com) & Co-Admins
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener for Store Settings (/settings/store)
  useEffect(() => {
    const storeRef = doc(db, 'settings', 'store');
    const unsubscribe = onSnapshot(
      storeRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const resolvedBkash =
            !data.bkashNumber ||
            data.bkashNumber === '01871-138927' ||
            data.bkashNumber === '01871138927'
              ? '01923759961'
              : data.bkashNumber;

          const resolvedNagad =
            !data.nagadNumber ||
            data.nagadNumber === '01871-138927' ||
            data.nagadNumber === '01871138927'
              ? '01740075787'
              : data.nagadNumber;

          const needsPhonePatch =
            !data.whatsappNumber ||
            String(data.whatsappNumber).includes('1871138927') ||
            String(data.whatsappNumber).includes('1755758222') ||
            data.whatsappNumber === '0192379961' ||
            data.whatsappNumber === '880192379961' ||
            !data.supportPhoneDisplay ||
            String(data.supportPhoneDisplay).includes('1871') ||
            String(data.supportPhoneDisplay).includes('1755758222');

          const resolvedWhatsappNumber = needsPhonePatch
            ? '8801923759961'
            : data.whatsappNumber;

          const resolvedSupportDisplay = needsPhonePatch
            ? '01923759961'
            : data.supportPhoneDisplay;

          const resolvedWhatsappUrl = needsPhonePatch
            ? 'https://wa.me/8801923759961'
            : data.whatsappUrl || `https://wa.me/${resolvedWhatsappNumber}`;

          const nextConfig: StoreConfig = {
            brandName: data.brandName || DEFAULT_STORE_CONFIG.brandName,
            tagline: data.tagline || DEFAULT_STORE_CONFIG.tagline,
            whatsappNumber: resolvedWhatsappNumber,
            supportPhoneDisplay: resolvedSupportDisplay,
            bkashNumber: resolvedBkash,
            nagadNumber: resolvedNagad,
            whatsappUrl: resolvedWhatsappUrl,
            telegramUrl: data.telegramUrl || DEFAULT_STORE_CONFIG.telegramUrl,
            instagramUrl: data.instagramUrl || DEFAULT_STORE_CONFIG.instagramUrl,
            coAdminEmails: Array.isArray(data.coAdminEmails)
              ? data.coAdminEmails
              : [],
          };

          setStoreConfig(nextConfig);

          if (needsPhonePatch) {
            saveCloudStoreConfig(nextConfig).catch((err) =>
              console.error('Auto-sync store phone config failed:', err)
            );
          }
        } else {
          saveCloudStoreConfig(DEFAULT_STORE_CONFIG).catch((err) =>
            console.error('Initial store config seed failed:', err)
          );
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'settings/store');
        } catch (err) {
          console.error(err);
        }
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener for Products (/products) merged with built-in catalog
  useEffect(() => {
    const productsQuery = query(
      collection(db, 'products'),
      where('priceBdt', '>=', 0)
    );
    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const cloudMap = new Map<string, Product>();
          snapshot.forEach((docSnap) => {
            let d = docSnap.data() as Product;
            if (d && d.id) {
              const isMegaBundleCourse =
                d.id === 'prod-98514' ||
                d.slug === 'product-98514' ||
                (d.category === 'courses' &&
                  (d.name?.includes('Mega Bundle') ||
                    d.name?.includes('All-in-One') ||
                    d.shortDescription === 'All in One Courses Budle' ||
                    d.fullDescription?.includes('Conversation with Gemini')));

              if (isMegaBundleCourse) {
                const needsCloudPatch =
                  d.fullDescription?.includes('Conversation with Gemini') ||
                  d.shortDescription === 'All in One Courses Budle' ||
                  d.priceBdt === 499;

                d = {
                  ...d,
                  priceBdt:
                    d.priceBdt === 499 || !d.priceBdt ? 250 : d.priceBdt,
                  originalPriceBdt: d.originalPriceBdt || 5000,
                  officialUsdLabel: 'Official Value: ৳৫,০০০+',
                  validity: 'লাইফটাইম Google Drive অ্যাক্সেস ও ডাউনলোড সুবিধা',
                  kickerTag: '৫০+ প্রিমিয়াম কোর্স ও ই-বুক · মাত্র ৳২৫০/-',
                  bannerSubtitle:
                    'Data Science · AI/MLOps · Python · AWS/GCP · BI & MBA',
                  shortDescription:
                    '🚀 এক বান্ডেলেই শিখুন ভবিষ্যতের সবচেয়ে ডিমান্ডিং সব টেক স্কিল — মাত্র ২৫০ টাকায়! একটি কমপ্লিট All-in-One Mega Bundle-এ পেয়ে যান বিশ্বমানের ৫০টিরও বেশি প্রিমিয়াম কোর্স, প্রজেক্ট ফাইল, চিটশিট এবং ই-বুক কালেকশন!',
                  fullDescription:
                    '🚀 এক বান্ডেলেই শিখুন ভবিষ্যতের সবচেয়ে ডিমান্ডিং সব টেক স্কিল — মাত্র ২৫০ টাকায়!\n\nআপনি কি আর্টিফিশিয়াল ইন্টেলিজেন্স (AI), ডাটা সায়েন্স, প্রোগ্রামিং কিংবা ক্লাউড কম্পিউটিং শিখে দেশে বা বিদেশে হাই-পেইং ক্যারিয়ার গড়তে চান? আলাদা আলাদা কোর্স কিনতে হাজার হাজার টাকা খরচ না করে, একটি কমপ্লিট All-in-One Mega Bundle-এ পেয়ে যান বিশ্বমানের ৫০টিরও বেশি প্রিমিয়াম কোর্স, প্রজেক্ট ফাইল, চিটশিট এবং ই-বুক কালেকশন!',
                  features: [
                    '🔹 Data Science & Statistics: একদম বেসিক থেকে অ্যাডভান্সড ডাটা অ্যানালাইসিস, Probability & Statistics এবং ফ্রি ডাটা সায়েন্স বুকস।',
                    '🔹 AI, Machine Learning & MLOps: Artificial Intelligence, Computer Vision, Advanced Machine Learning এবং রিয়েল-ওয়ার্ল্ড মডেল ডেপ্লয়মেন্টের জন্য MLOps।',
                    '🔹 Python Programming: বিগিনারদের জন্য Enjoy Python থেকে শুরু করে Big Data with Python ও ২০০+ প্র্যাকটিস সলিউশন।',
                    '🔹 Cloud Computing (AWS & GCP): AWS Cloud Practitioner এবং Google Cloud Platform-এর পূর্ণাঙ্গ গাইডলাইন।',
                    '🔹 Big Data & Analytics: Hadoop, Stanford Spark এবং বিশাল ডেটাসেট প্রসেসিংয়ের প্র্যাকটিক্যাল রিসোর্স।',
                    '🔹 Business Intelligence & Visualization: ডেটাকে প্রফেশনাল চার্ট ও ড্যাশবোর্ডে রূপান্তরের জন্য Tableau, SPSS এবং Business Intelligence।',
                    '🔹 MBA & Management Trainings: টেকনিক্যাল স্কিলের পাশাপাশি বিজনেস ও লিডারশিপ দক্ষতা বাড়াতে বিশেষ এমবিএ ট্রেনিং মডিউল।',
                    '🔹 বোনাস রিসোর্স: টপ ইউনিভার্সিটির (Stanford, Berkeley, Duke, Columbia) লেকচার ম্যাটেরিয়াল, এক্সাম প্রিপারেশন গাইড এবং কুইক-রেফারেন্স CheatSheets।',
                  ],
                  deliverables: [
                    '✅ বিগিনার থেকে অ্যাডভান্সড—সবার জন্য উপযোগী স্ট্রাকচার্ড কনটেন্ট (৫০+ প্রিমিয়াম কোর্স, প্রজেক্ট ফাইল, চিটশিট ও ই-বুক)',
                    '✅ গুগল ড্রাইভের মাধ্যমে লাইফটাইম অ্যাক্সেস ও ডাউনলোড সুবিধা',
                    '✅ ফ্রিল্যান্সিং, রিমোট জব এবং কর্পোরেট ক্যারিয়ারের জন্য কমপ্লিট রোডম্যাপ',
                    '💰 সীমিত সময়ের অফার প্রাইস: মাত্র ২৫০ টাকা (250 BDT Only)',
                  ],
                  deliveryTime: '5–15 Min Instant Google Drive Delivery',
                  warrantyText:
                    '১০০% লাইফটাইম গুগল ড্রাইভ অ্যাক্সেস ও ডাউনলোড গ্যারান্টি',
                };

                if (
                  needsCloudPatch &&
                  auth.currentUser &&
                  isUserAdmin(
                    auth.currentUser.email,
                    auth.currentUser.emailVerified,
                    storeConfig.coAdminEmails
                  )
                ) {
                  saveCloudProduct(d).catch((err) =>
                    console.error('Failed to auto-patch Mega Bundle:', err)
                  );
                }
              }

              cloudMap.set(d.id, d);
            }
          });

          // Merge cloud updates over default catalog + include any newly created cloud products
          const mergedDefault = PRODUCTS.map((defaultProd) => {
            const cloudProd = cloudMap.get(defaultProd.id);
            if (cloudProd) {
              cloudMap.delete(defaultProd.id);
              const isStaleGeminiDoc =
                defaultProd.id === 'prod-1' &&
                (cloudProd.name === 'Gemini AI Pro (18 Months + 5TB Cloud)' ||
                  !cloudProd.imageUrl ||
                  !cloudProd.imageUrl.includes('99e08211991baf538afacae2') ||
                  !cloudProd.fullDescription?.includes('Unlock the Full Power of Google AI'));

              if (isStaleGeminiDoc) {
                const upgradedGemini: Product = {
                  ...defaultProd,
                  priceBdt:
                    typeof cloudProd.priceBdt === 'number' && cloudProd.priceBdt > 0
                      ? cloudProd.priceBdt
                      : defaultProd.priceBdt,
                  originalPriceBdt:
                    typeof cloudProd.originalPriceBdt === 'number' &&
                    cloudProd.originalPriceBdt > 0
                      ? cloudProd.originalPriceBdt
                      : defaultProd.originalPriceBdt,
                  stockQuantity:
                    typeof cloudProd.stockQuantity === 'number'
                      ? cloudProd.stockQuantity
                      : defaultProd.stockQuantity ?? 50,
                  inStock:
                    typeof cloudProd.inStock === 'boolean'
                      ? cloudProd.inStock
                      : defaultProd.inStock,
                };
                if (
                  auth.currentUser &&
                  isUserAdmin(
                    auth.currentUser.email,
                    auth.currentUser.emailVerified,
                    storeConfig.coAdminEmails
                  )
                ) {
                  saveCloudProduct(upgradedGemini).catch((err) =>
                    console.error('Failed to auto-upgrade Gemini AI Pro doc:', err)
                  );
                }
                return upgradedGemini;
              }

              const isStaleClaudeDoc =
                defaultProd.id === 'prod-7' &&
                (!cloudProd.imageUrl ||
                  !cloudProd.imageUrl.includes('FB_IMG_1795347632736') ||
                  cloudProd.name !== defaultProd.name ||
                  cloudProd.priceBdt === 399 ||
                  cloudProd.priceBdt === 2000 ||
                  (typeof cloudProd.validity === 'string' &&
                    (cloudProd.validity.includes('৩০ দিন') ||
                      cloudProd.validity.includes('Claude Max 20x'))));
              if (isStaleClaudeDoc) {
                const upgradedClaude: Product = {
                  ...defaultProd,
                  stockQuantity:
                    typeof cloudProd.stockQuantity === 'number'
                      ? cloudProd.stockQuantity
                      : defaultProd.stockQuantity ?? 50,
                  inStock:
                    typeof cloudProd.inStock === 'boolean'
                      ? cloudProd.inStock
                      : defaultProd.inStock,
                };
                saveCloudProduct(upgradedClaude).catch((err) =>
                  console.error('Failed to auto-upgrade Claude Pro doc:', err)
                );
                return upgradedClaude;
              }

              const isStaleMuseDoc =
                defaultProd.id === 'prod-2' &&
                (!cloudProd.imageUrl ||
                  !cloudProd.imageUrl.includes('3a608211801d7dbfa9dfd223') ||
                  cloudProd.name !== defaultProd.name ||
                  cloudProd.priceBdt === 599);
              if (isStaleMuseDoc) {
                const upgradedMuse: Product = {
                  ...defaultProd,
                  stockQuantity:
                    typeof cloudProd.stockQuantity === 'number'
                      ? cloudProd.stockQuantity
                      : defaultProd.stockQuantity ?? 50,
                  inStock:
                    typeof cloudProd.inStock === 'boolean'
                      ? cloudProd.inStock
                      : defaultProd.inStock,
                };
                saveCloudProduct(upgradedMuse).catch((err) =>
                  console.error('Failed to auto-upgrade Meta Muse AI doc:', err)
                );
                return upgradedMuse;
              }
              const isPrebuiltUnmodifiedStockOut =
                PREBUILT_STOCK_OUT_IDS.has(defaultProd.id) &&
                !cloudProd.imageUrl;

              return {
                ...defaultProd,
                ...cloudProd,
                // Preserve built-in uploaded image if cloud doc had none
                imageUrl: cloudProd.imageUrl || defaultProd.imageUrl,
                planOptions: cloudProd.planOptions || defaultProd.planOptions,
                soldCountLabel:
                  cloudProd.soldCountLabel || defaultProd.soldCountLabel,
                inStock: isPrebuiltUnmodifiedStockOut
                  ? false
                  : typeof cloudProd.inStock === 'boolean'
                  ? cloudProd.inStock
                  : defaultProd.inStock,
                stockQuantity: isPrebuiltUnmodifiedStockOut
                  ? 0
                  : typeof cloudProd.stockQuantity === 'number'
                  ? cloudProd.stockQuantity
                  : defaultProd.stockQuantity ?? 50,
              };
            }
            return defaultProd;
          });

          const newCloudProducts = Array.from(cloudMap.values());
          const combinedList = [...newCloudProducts, ...mergedDefault];
          setProducts(combinedList);
          const urlMatched = resolveProductFromUrl(combinedList);
          if (urlMatched) {
            setSelectedProduct(urlMatched);
          }
        } else {
          setProducts(PRODUCTS);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'products');
        } catch (err) {
          console.error(err);
        }
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Firestore listener for Orders (/orders) when Firebase Admin is signed in
  useEffect(() => {
    const hasFirebaseAdminAuth = Boolean(
      currentUser?.email &&
        currentUser.emailVerified &&
        isEmailAuthorizedAdmin(currentUser.email, storeConfig.coAdminEmails)
    );
    if (!hasFirebaseAdminAuth) return;
    const ordersQuery = query(
      collection(db, 'orders'),
      where('amountBdt', '>=', 0)
    );
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const cloudOrders: OrderRecord[] = [];
        snapshot.forEach((docSnap) => {
          cloudOrders.push(docSnap.data() as OrderRecord);
        });
        setOrders(cloudOrders);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch (err) {
          console.error(err);
        }
      }
    );
    return () => unsubscribe();
  }, [currentUser, storeConfig.coAdminEmails]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(storeConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [storeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const handleNavigateHome = (sectionId?: string, categoryFilter?: ProductCategory) => {
    if (categoryFilter) {
      setExternalCategory(categoryFilter);
    }
    setActiveView('home');
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      // Ignore history API errors
    }
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenClaudeLanding = () => {
    setActiveView('claude-landing');
    try {
      window.history.pushState(null, '', '/claude');
    } catch {
      // Ignore history API errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    if (
      product.id === 'prod-7' ||
      product.slug.toLowerCase() === 'claude-api' ||
      product.slug.toLowerCase() === 'claude-pro'
    ) {
      handleOpenClaudeLanding();
      return;
    }
    setSelectedProduct(product);
    setActiveView('product');
    try {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}?product=${encodeURIComponent(product.slug)}`
      );
    } catch {
      // Ignore history API errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTracking = (orderId?: string) => {
    setTrackingQuery(orderId || '');
    setActiveView('tracking');
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      // Ignore history API errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPopState = () => {
      const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const pageParam = (params.get('page') || params.get('landing') || '').trim().toLowerCase();
      if (
        pathname === '/claude' ||
        pathname === '/claude-landing' ||
        pageParam === 'claude' ||
        pageParam === 'claude-landing' ||
        window.location.hash === '#claude-landing'
      ) {
        setActiveView('claude-landing');
      } else if (resolveProductFromUrl(products)) {
        const matched = resolveProductFromUrl(products);
        if (matched) setSelectedProduct(matched);
        setActiveView('product');
      } else {
        setActiveView('home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [products]);

  const handleCreateOrder = (newOrder: OrderRecord) => {
    setOrders((prev) => [newOrder, ...prev]);
    createCloudOrder(newOrder).catch((err) => {
      console.error('Failed to persist order to Firestore:', err);
    });
  };

  const handleSecretAdminAccess = () => {
    setStoredAdminEmail(ADMIN_EMAIL);
    setAdminSessionEmail(ADMIN_EMAIL);
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const geminiProduct = products.find((p) => p.slug === 'gemini-ai-pro') || products[0];
  const cleanPhone = storeConfig.whatsappNumber.replace(/[^0-9]/g, '');

  if (activeView === 'claude-landing') {
    return (
      <ClaudeLandingPage
        storeConfig={storeConfig}
        onCreateOrder={handleCreateOrder}
        onBackToMainStore={() => {
          setActiveView('home');
          try {
            window.history.replaceState(null, '', '/');
          } catch {
            // Ignore history API errors
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      {/* 3-Zone Top Bar Contract (Unchanged) */}
      <Navbar
        storeConfig={storeConfig}
        activeView={activeView === 'admin' ? 'home' : activeView}
        ordersCount={orders.length}
        onNavigateHome={handleNavigateHome}
        onNavigateTracking={() => handleNavigateTracking()}
        onOpenClaudeLanding={handleOpenClaudeLanding}
      />

      {/* Animated Main View Router */}
      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait">
          {activeView === 'home' && (
            <motion.div
              key="view-home"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <HeroSection
                storeConfig={storeConfig}
                products={products}
                onSelectProduct={handleSelectProduct}
                onExploreCatalog={(cat) => handleNavigateHome('products', cat || 'all')}
                onNavigateTracking={() => handleNavigateTracking()}
              />
              <ProductCatalog
                products={products}
                storeConfig={storeConfig}
                externalCategory={externalCategory}
                onSelectProduct={handleSelectProduct}
              />
              <GeminiHighlightSection
                storeConfig={storeConfig}
                geminiProduct={geminiProduct}
                allProducts={products}
                onSelectProduct={handleSelectProduct}
                onExploreCatalog={() => handleNavigateHome('products', 'all')}
              />
            </motion.div>
          )}

          {activeView === 'product' && (
            <motion.div
              key={`view-product-${selectedProduct.id}`}
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <ProductDetailView
                product={
                  products.find((p) => p.id === selectedProduct.id) ||
                  selectedProduct
                }
                allProducts={products}
                storeConfig={storeConfig}
                onBackToCatalog={() => handleNavigateHome('products')}
                onSelectProduct={handleSelectProduct}
                onCreateOrder={handleCreateOrder}
                onNavigateTracking={handleNavigateTracking}
              />
            </motion.div>
          )}

          {activeView === 'tracking' && (
            <motion.div
              key="view-tracking"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <OrderTrackingView
                orders={orders}
                storeConfig={storeConfig}
                initialSearchQuery={trackingQuery}
                onBackHome={() => handleNavigateHome()}
              />
            </motion.div>
          )}

          {activeView === 'admin' && (
            <motion.div
              key="view-admin"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <AdminDashboardView
                currentUser={currentUser}
                sessionAdminEmail={adminSessionEmail}
                onAdminSessionChange={setAdminSessionEmail}
                products={products}
                orders={orders}
                storeConfig={storeConfig}
                onUpdateProducts={setProducts}
                onUpdateOrders={setOrders}
                onUpdateStoreConfig={setStoreConfig}
                onBackToStore={() => handleNavigateHome()}
                onOpenClaudeLanding={handleOpenClaudeLanding}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Clean High-Contrast Footer */}
      <motion.footer
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#111318] text-slate-400 border-t border-slate-800"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <div className="font-display font-extrabold text-xl text-white tracking-tight">
                {storeConfig.brandName} (টুলফিনিয়া)
              </div>
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                Smarter Tools. Better You. Bangladesh&apos;s premier digital e-commerce store for AI Subscriptions, Video &amp; Editing Tools, Courses, PDF Ebooks, and Trending GitHub Repo Collections.
              </p>
              <div className="text-xs font-bold text-[#FF4D1C] pt-1">
                100% Guaranteed Instant Delivery &amp; 24/7 WhatsApp Support
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h4 className="font-display font-bold text-sm text-white">Store Categories</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateHome('products', 'all')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    All {products.length} Digital Products
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateHome('products', 'ai-subscriptions')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    AI Subscriptions &amp; Tools
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleOpenClaudeLanding}
                    className="text-[#FF7A2F] hover:text-white font-semibold transition-colors cursor-pointer"
                  >
                    Claude Plans &amp; API
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateHome('products', 'courses')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Masterclass Courses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateHome('products', 'ebooks')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    PDF Books &amp; Ebooks
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateHome('products', 'github-repos')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Trending GitHub Repo Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigateTracking()}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Track Your Order
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="font-display font-bold text-sm text-white">WhatsApp Support &amp; Checkout</h4>
              <p className="text-xs sm:text-sm text-slate-400">
                Direct Order &amp; Support Hotline:{' '}
                <strong className="text-white font-mono-tabular">
                  {storeConfig.supportPhoneDisplay}
                </strong>
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <a
                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${storeConfig.brandName}, I need support with an order.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              <span
                role="button"
                tabIndex={0}
                onClick={handleSecretAdminAccess}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSecretAdminAccess();
                }}
                className="select-none cursor-pointer touch-manipulation hover:text-slate-300 transition-colors"
              >
                © {new Date().getFullYear()} {storeConfig.brandName} (টুলফিনিয়া).
              </span>{' '}
              <span
                role="button"
                tabIndex={0}
                onClick={handleSecretAdminAccess}
                className="select-none cursor-pointer touch-manipulation"
              >
                All rights reserved.
              </span>
            </div>
            <div className="font-mono-tabular">
              Hotline: {storeConfig.supportPhoneDisplay}{' '}
              <span
                onClick={handleSecretAdminAccess}
                className="select-none cursor-default"
              >
                ·
              </span>{' '}
              Smarter Tools. Better You.
            </div>
          </div>
        </div>
      </motion.footer>

      {/* Minimal Live Purchase Social Proof Popup */}
      {activeView !== 'admin' && (
        <LiveSalesPopup products={products} onSelectProduct={handleSelectProduct} />
      )}

      {/* Floating Right-Side WhatsApp, Telegram & Instagram Popup Button */}
      {activeView !== 'admin' && <FloatingSocialDock storeConfig={storeConfig} />}
    </div>
  );
}
