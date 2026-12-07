import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ShieldCheck,
  MessageCircle,
  Copy,
  CheckCircle2,
  Lock,
  ArrowRight,
  SearchCheck,
  UserCheck,
  CreditCard,
  HelpCircle,
  ChevronDown,
  PackageCheck,
  Star,
  Zap,
  Headphones,
  Download,
  FileCheck2,
} from 'lucide-react';
import { Product, StoreConfig, OrderRecord } from '../types';
import { ProductIcon, ProductVisualBanner, BkashBadge, NagadBadge } from './ProductIcon';
import { buildWhatsAppOrderUrl, FAQ_ITEMS, CUSTOMER_REVIEWS } from '../data/products';
import { downloadOfficialOrderReceipt } from '../utils/receiptGenerator';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  storeConfig: StoreConfig;
  onBackToCatalog: () => void;
  onSelectProduct: (product: Product) => void;
  onCreateOrder: (order: OrderRecord) => void;
  onNavigateTracking: (orderId?: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  allProducts,
  storeConfig,
  onBackToCatalog,
  onSelectProduct,
  onCreateOrder,
  onNavigateTracking,
}) => {
  const checkoutSectionRef = useRef<HTMLDivElement | null>(null);
  const faqSectionRef = useRef<HTMLDivElement | null>(null);

  const planOptions = product.planOptions || [
    {
      label: product.validity,
      priceBdt: product.priceBdt,
      originalPriceBdt: product.originalPriceBdt,
    },
  ];

  const [selectedPlanIdx, setSelectedPlanIdx] = useState(0);
  const currentPlan = planOptions[selectedPlanIdx] || planOptions[0];

  const savingsAmount = Math.max(0, currentPlan.originalPriceBdt - currentPlan.priceBdt);
  const savingsPct = Math.round((savingsAmount / currentPlan.originalPriceBdt) * 100);
  const isOutOfStock =
    !product.inStock ||
    (typeof product.stockQuantity === 'number' && product.stockQuantity <= 0);

  // Registration & Payment state
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [senderWalletNumber, setSenderWalletNumber] = useState('');
  const [trxId, setTrxId] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [copiedProductLink, setCopiedProductLink] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const publicOrigin =
    typeof window !== 'undefined' && window.location.origin.includes('ais-dev-')
      ? window.location.origin.replace('ais-dev-', 'ais-pre-')
      : typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-pobe5erqwh767chyz6f64g-86135183385.asia-southeast1.run.app';
  const directProductShareUrl =
    product.slug === 'claude-api'
      ? 'https://is.gd/toolfiniaclaude'
      : `${publicOrigin}/?p=${encodeURIComponent(product.slug)}`;

  const handleCopyProductLink = () => {
    navigator.clipboard.writeText(directProductShareUrl);
    setCopiedProductLink(true);
    setTimeout(() => setCopiedProductLink(false), 2200);
  };

  const activeWalletNumber =
    paymentMethod === 'bkash' ? storeConfig.bkashNumber : storeConfig.nagadNumber;

  const directWhatsappUrl = buildWhatsAppOrderUrl(
    storeConfig.whatsappNumber,
    storeConfig.brandName,
    product.name,
    currentPlan.label,
    currentPlan.priceBdt
  );

  const scrollToRegistration = () => {
    checkoutSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToFaq = () => {
    faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(activeWalletNumber);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 2000);
  };

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim()) {
      setFormError('অনুগ্রহ করে রেজিস্ট্রেশন সেকশনে আপনার পূর্ণ নাম (Full Name) লিখুন।');
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setFormError('অনুগ্রহ করে আপনার সঠিক Delivery Gmail / Email দিন যেখানে অ্যাক্সেস পাঠানো হবে।');
      return;
    }
    if (customerPhone.replace(/[^0-9]/g, '').length < 10) {
      setFormError('অনুগ্রহ করে আপনার সঠিক ১১ ডিজিটের WhatsApp / Mobile নম্বর দিন।');
      return;
    }
    if (senderWalletNumber.replace(/[^0-9]/g, '').length < 10) {
      setFormError('যে বিকাশ/নগদ নম্বর থেকে টাকা পাঠিয়েছেন সেটি সঠিকভাবে লিখুন।');
      return;
    }
    if (trxId.trim().length < 5) {
      setFormError('অনুগ্রহ করে পেমেন্ট সেকশনে সঠিক Transaction ID (TrxID) লিখুন।');
      return;
    }

    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const newOrder: OrderRecord = {
      orderId: `ORD-${randomDigits}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      validity: currentPlan.label,
      amountBdt: currentPlan.priceBdt,
      paymentMethod,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerNote: customerNote.trim() || undefined,
      senderWalletNumber: senderWalletNumber.trim(),
      trxId: trxId.trim().toUpperCase(),
      status: 'Pending Verification',
      createdAt: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      activationNote:
        'Your Registration & TrxID have been received! Delivery completes within 5–15 minutes on your Gmail & WhatsApp.',
    };

    onCreateOrder(newOrder);
    setCreatedOrder(newOrder);
    // Automatically generate and download official customer receipt in real-time
    setTimeout(() => {
      try {
        downloadOfficialOrderReceipt(newOrder, storeConfig);
      } catch (err) {
        console.error('Receipt generation failed:', err);
      }
    }, 250);
  };

  const deliverablesList = product.deliverables || [
    `Official ${product.name} Access on your Personal Email`,
    `${currentPlan.label} Full Validity & Replacement Guarantee`,
    'Step-by-Step Activation & Usage Guide',
    '24/7 Priority WhatsApp Customer Support',
  ];

  const combinedFaqs = [
    ...(product.productFaqs || []),
    ...FAQ_ITEMS.map((f) => ({ question: f.question, answer: f.answer })),
  ].slice(0, 6);

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && p.inStock)
    .slice(0, 3);

  return (
    <div className="pb-20 bg-[#FAF9F6]">
      {/* ==================== 1. CLEAN WORLD-CLASS SALES HERO SECTION ==================== */}
      <section className="pt-6 pb-14 sm:pt-10 sm:pb-20 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Top Navigation & Quick Jump Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200/80">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#FF4D1C] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to {storeConfig.brandName} Catalog</span>
            </button>

            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-600">
              <button
                type="button"
                onClick={scrollToRegistration}
                className="hover:text-[#FF4D1C] transition-colors cursor-pointer"
              >
                01. Registration
              </button>
              <button
                type="button"
                onClick={scrollToRegistration}
                className="hover:text-[#FF4D1C] transition-colors cursor-pointer"
              >
                02. Payment Options
              </button>
              <button
                type="button"
                onClick={scrollToFaq}
                className="hover:text-[#FF4D1C] transition-colors cursor-pointer"
              >
                03. Product FAQ
              </button>
              <button
                type="button"
                onClick={handleCopyProductLink}
                className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FFF0EB] border border-slate-200 hover:border-[#FF4D1C] text-slate-800 hover:text-[#FF4D1C] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedProductLink ? 'Link Copied!' : 'Copy Product Link'}</span>
              </button>
            </div>
          </div>

          {/* Hero 2-Column Sales Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Clean Sales Pitch, Plan Selector & Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0EB] text-[#FF4D1C] text-xs font-extrabold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D1C]" />
                  <span>
                    {product.categoryLabel} · {product.deliveryTime}
                  </span>
                </div>
                {isOutOfStock ? (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-extrabold uppercase tracking-wider shadow-xs">
                    <span>Stock Out · বর্তমানে স্টক শেষ</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-extrabold font-mono-tabular">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{product.soldCountLabel || '320+ Sold'}</span>
                  </div>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-950 tracking-tight leading-[1.14]">
                {product.name}
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed whitespace-pre-line">
                {product.fullDescription}
              </p>

              {/* Price & Discount Highlight Box */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Special {storeConfig.brandName} Offer Price:
                  </div>
                  <div className="flex items-baseline gap-3 mt-1 font-mono-tabular">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                      ৳{currentPlan.priceBdt.toLocaleString()}
                    </span>
                    <span className="text-base text-slate-400 line-through">
                      ৳{currentPlan.originalPriceBdt.toLocaleString()}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#FFF0EB] text-[#FF4D1C] text-xs font-extrabold">
                      Save {savingsPct}%
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs font-bold text-slate-900">{currentPlan.label}</div>
                  <div className="text-xs text-emerald-700 font-semibold mt-0.5">
                    {product.warrantyText}
                  </div>
                </div>
              </div>

              {/* Plan / Edition Selector if multiple options */}
              {planOptions.length > 1 && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Choose Your Package / Edition:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {planOptions.map((opt, idx) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setSelectedPlanIdx(idx)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          selectedPlanIdx === idx
                            ? 'border-[#FF4D1C] bg-[#FFF8F5] text-slate-950 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-base font-extrabold font-mono-tabular text-[#FF4D1C] mt-1">
                          ৳{opt.priceBdt.toLocaleString()}{' '}
                          <span className="text-xs font-normal text-slate-400 line-through">
                            ৳{opt.originalPriceBdt.toLocaleString()}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Primary Funnel CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                {isOutOfStock ? (
                  <button
                    type="button"
                    disabled
                    className="px-7 py-4 rounded-full bg-rose-100 border border-rose-200 text-rose-700 font-extrabold text-sm sm:text-base inline-flex items-center gap-2 cursor-not-allowed"
                  >
                    <span>বর্তমানে স্টক আউট (Stock Out)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={scrollToRegistration}
                    className="px-7 py-4 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-extrabold text-sm sm:text-base inline-flex items-center gap-2.5 shadow-lg shadow-[#FF4D1C]/25 transition-all cursor-pointer"
                  >
                    <span>রেজিস্ট্রেশন ও অর্ডার করুন (৳{currentPlan.priceBdt.toLocaleString()})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <a
                  href={directWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-4 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-900 font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Ask on WhatsApp</span>
                </a>
              </div>
            </motion.div>

            {/* Right Column: Visual Product Card & Instant Deliverables Box */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
                <ProductVisualBanner product={product} />

                <div className="p-6 space-y-5">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#FF4D1C] mb-3 flex items-center gap-2">
                      <PackageCheck className="w-4 h-4" />
                      <span>
                        {product.id === 'prod-98514' ||
                        product.name.includes('Mega Bundle')
                          ? '✨ কেন এই বান্ডেলটি আপনার জন্য সেরা?'
                          : product.slug === 'gemini-ai-pro'
                          ? 'Subscription Details:'
                          : product.slug === 'claude-api'
                          ? 'বিশেষ অফার: মাত্র ৳৩,৩৯০ — যা যা থাকছে:'
                          : product.slug === 'muse-ai'
                          ? 'Meta Muse AI — Included Access Options:'
                          : 'What You Receive Instantly After Order:'}
                      </span>
                    </div>
                    <ul className="space-y-2.5">
                      {deliverablesList.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <span>Accepted Payment:</span>
                      <div className="inline-flex items-center gap-2 bg-white border border-slate-200/80 px-2.5 py-1 rounded-lg">
                        <BkashBadge className="h-6" />
                        <span className="text-slate-300">|</span>
                        <NagadBadge className="h-6" />
                      </div>
                    </div>
                    <span className="font-mono-tabular text-emerald-700 font-bold">
                      {product.deliveryTime}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================== 1B. TRUST & SECURITY SECTION ==================== */}
      <section className="py-10 sm:py-14 border-b border-slate-200/80 bg-white/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>TRUST &amp; SECURITY GUARANTEE</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                Why 3,800+ Customers Trust {storeConfig.brandName}
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold self-start sm:self-auto">
              <Lock className="w-3.5 h-3.5" />
              <span>100% Verified Official Digital Delivery</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {/* Badge 1: Instant Delivery */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#FF4D1C]/40 transition-colors flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0EB] border border-[#FFD8C7] text-[#FF4D1C] flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#FFF0EB] text-[#FF4D1C] text-[11px] font-extrabold uppercase tracking-wider font-mono-tabular">
                  {product.deliveryTime}
                </span>
              </div>
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-950">
                  Instant Delivery (দ্রুত ডেলিভারি)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  পেমেন্ট ও TrxID সাবমিট করার মাত্র ৫–১৫ মিনিটের মধ্যে আপনার নিজের পার্সোনাল Gmail এবং WhatsApp-এ সরাসরি অ্যাক্সেস পৌঁছে দেওয়া হয়।
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Direct Email &amp; WhatsApp Fulfillment</span>
              </div>
            </div>

            {/* Badge 2: Secure Payment */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#FF4D1C]/40 transition-colors flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white border border-slate-200/80">
                  <BkashBadge className="h-5" />
                  <span className="text-slate-300">|</span>
                  <NagadBadge className="h-5" />
                </div>
              </div>
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-950">
                  Secure Payment (নিরাপদ পেমেন্ট)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  কোনো আন্তর্জাতিক ডুয়েল-কারেন্সি কার্ডের প্রয়োজন নেই। বিকাশ ও নগদ Send Money এবং TrxID ভেরিফিকেশনের মাধ্যমে ১০০% নিরাপদ পেমেন্ট।
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Verified TrxID Protection &amp; Warranty</span>
              </div>
            </div>

            {/* Badge 3: 24/7 Support */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-[#FF4D1C]/40 transition-colors flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
                  <Headphones className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 text-[11px] font-extrabold uppercase tracking-wider">
                  24/7 Live Help
                </span>
              </div>
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-950">
                  24/7 Dedicated Support (সার্বক্ষণিক সাপোর্ট)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  অ্যাক্টিভেশন গাইডলাইন বা যেকোনো টেকনিক্যাল প্রয়োজনে আমাদের WhatsApp হটলাইনে ({storeConfig.supportPhoneDisplay}) পাচ্ছেন ২৪/৭ লাইভ কাস্টমার সাপোর্ট।
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{product.warrantyText}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. FEATURES & 3-STEP HOW IT WORKS SECTION ==================== */}
      <section className="py-14 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Key Features Bento Card */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
              <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
              <span>INCLUDED FEATURES &amp; MODULES</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mb-4">
              {product.id === 'prod-98514' ||
              product.name.includes('Mega Bundle')
                ? '📦 এই মেগা বান্ডেলে যা যা থাকছে:'
                : product.slug === 'gemini-ai-pro'
                ? "What's Included?"
                : product.slug === 'claude-api'
                ? 'What Can You Do With Claude Pro?'
                : product.slug === 'muse-ai'
                ? 'What Can You Create with Meta Muse AI?'
                : `Everything Included in ${product.name}`}
            </h2>
            {product.slug === 'muse-ai' && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                <strong className="text-slate-900">
                  One Platform. Endless Creative Possibilities.
                </strong>{' '}
                Why spend hours working with multiple creative tools when you can explore a powerful AI-driven creative environment? Meta Muse AI helps you turn creative ideas into engaging digital content with AI-powered capabilities.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {product.features.map((feat, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                    {feat}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-2xl bg-[#FFF2EC] border border-[#FFD8C7] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-[#FF4D1C] shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-bold text-slate-950">
                    {product.warrantyText}
                  </div>
                  <div className="text-xs text-slate-600">
                    100% verified digital access backed by {storeConfig.brandName} support.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={scrollToRegistration}
                className="px-4 py-2 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Register &amp; Order Now →
              </button>
            </div>
          </div>

          {/* 3-Step Buyer Journey Dark Card */}
          <div className="lg:col-span-5 rounded-3xl bg-[#111318] text-white p-6 sm:p-8 space-y-6 shadow-lg">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#FF4D1C] mb-1">
                FAST 3-STEP DELIVERY
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                কীভাবে ৫–১৫ মিনিটে অ্যাক্সেস পাবেন
              </h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-[#FF4D1C] text-white font-mono-tabular font-bold text-xs flex items-center justify-center shrink-0">
                  01
                </div>
                <div>
                  <div className="font-bold text-sm text-white">Complete Customer Registration</div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    নিচের রেজিস্ট্রেশন বক্সে আপনার নাম, Delivery Gmail এবং WhatsApp নম্বর লিখুন।
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-white/15 text-white font-mono-tabular font-bold text-xs flex items-center justify-center shrink-0">
                  02
                </div>
                <div>
                  <div className="font-bold text-sm text-white">Send Money via bKash or Nagad</div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    প্রদর্শিত বিকাশ বা নগদ পার্সোনাল নম্বরে ৳{currentPlan.priceBdt} টাকা Send Money করে TrxID দিন।
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-mono-tabular font-bold text-xs flex items-center justify-center shrink-0">
                  03
                </div>
                <div>
                  <div className="font-bold text-sm text-emerald-300">
                    Receive Instant Email &amp; Drive Delivery
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    মাত্র ৫–১৫ মিনিটের মধ্যে আপনার Gmail এবং WhatsApp-এ সম্পূর্ণ অ্যাক্সেস পৌঁছে যাবে!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Google Gemini AI Pro (18 Months) Dedicated Showcase: Subscription Details, Who Is This For?, Why Choose TOOLFINIA? & Poster */}
        {product.slug === 'gemini-ai-pro' && (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Cols: Subscription Details, Who Is This For? & Why Choose TOOLFINIA? */}
            <div className="lg:col-span-7 space-y-6">
              {/* Subscription Details */}
              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                  <PackageCheck className="w-4 h-4" />
                  <span>SUBSCRIPTION DETAILS</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                  Subscription Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Duration
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-950 mt-1">
                      18 Months
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Account Type
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-950 mt-1">
                      Personal Email
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Access
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
                      Google AI tools and features included in the offered subscription
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FFF2EC] border border-[#FFD8C7]">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#FF4D1C]">
                      Bonus
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-slate-950 mt-1">
                      Free Prompt Engineering PDF Book
                    </div>
                  </div>
                </div>
              </div>

              {/* Who Is This For? */}
              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                  <UserCheck className="w-4 h-4" />
                  <span>TARGET AUDIENCE</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                  Who Is This For?
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    'AI Content Creators',
                    'Freelancers & Entrepreneurs',
                    'Website and App Builders',
                    'Students & Researchers',
                    'Digital Marketers',
                    'Business Owners',
                  ].map((role) => (
                    <div
                      key={role}
                      className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex items-center gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-slate-900">{role}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Why Choose TOOLFINIA? */}
              <div className="rounded-3xl bg-[#111318] text-white p-6 sm:p-8 space-y-4 shadow-lg">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>WHY CHOOSE TOOLFINIA?</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                  Why Choose TOOLFINIA?
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Get more value from AI with a convenient subscription and the essential tools to create, research, automate, and build smarter.
                </p>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="font-display text-sm sm:text-base font-extrabold text-amber-300">
                    One Subscription. More Possibilities. Unlimited Creativity.
                  </div>
                  <div className="text-xs sm:text-sm text-emerald-300 font-semibold mt-1">
                    Upgrade your AI experience with TOOLFINIA today!
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={scrollToRegistration}
                    className="px-6 py-3 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Upgrade Now — ৳{currentPlan.priceBdt.toLocaleString()}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Official Google Gemini AI Pro Poster Card */}
            <div className="lg:col-span-5 rounded-3xl bg-[#060B22] border border-blue-900/60 p-4 shadow-xl overflow-hidden">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 px-2 pb-3 flex items-center justify-between">
                <span>Google Gemini AI Pro — 18 Months</span>
                <span className="text-cyan-300">Personal Email</span>
              </div>
              <img
                src="/assets/aistudio/file_0000000099e08211991baf538afacae2_cebd91c6.png"
                alt="Google Gemini AI Pro – 18 Months Premium Subscription | Personal Email"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-2xl border border-white/10 block"
              />
            </div>
          </div>
        )}

        {/* Claude Pro – Your AI-Powered Productivity Partner Dedicated Showcase */}
        {product.slug === 'claude-api' && (
          <div className="mt-10 space-y-8">
            {/* 1. কেন Claude Pro ব্যবহার করবেন? & Your Exclusive TOOLFINIA Offer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* কেন Claude Pro ব্যবহার করবেন? */}
              <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
                    <span>WHY CLAUDE PRO?</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                    কেন Claude Pro ব্যবহার করবেন?
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Claude শুধু একটি সাধারণ AI Chatbot নয়। এটি আপনার একজন{' '}
                    <strong className="text-slate-900">
                      AI Assistant, Research Partner, Coding Assistant এবং Creative Problem Solver
                    </strong>{' '}
                    হিসেবে কাজ করতে পারে।
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    আপনি একজন উদ্যোক্তা, Freelancer, Developer, Content Creator কিংবা Business Owner যাই হোন না কেন, Claude আপনার কাজের জটিলতা কমিয়ে Productivity বাড়াতে সাহায্য করবে।
                  </p>
                </div>

                {/* Special Price Banner inside Why Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF2EC] border border-[#FFD8C7] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF4D1C]">
                      বিশেষ অফার · ৫৬% ছাড়
                    </div>
                    <div className="flex items-baseline gap-2.5 mt-1 font-mono-tabular">
                      <span className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                        ৳৩,৩৯০
                      </span>
                      <span className="text-sm sm:text-base font-bold text-rose-500/80 line-through">
                        ৳৭,৭৮০
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToRegistration}
                    className="px-5 py-2.5 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>ORDER NOW</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Your Exclusive TOOLFINIA Offer Table */}
              <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
                    <PackageCheck className="w-4 h-4" />
                    <span>YOUR EXCLUSIVE TOOLFINIA OFFER</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 mb-4">
                    Your Exclusive TOOLFINIA Offer
                  </h3>

                  <div className="overflow-hidden rounded-2xl border border-slate-200/90">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-950 text-white">
                          <th className="py-3 px-4 font-bold">সুবিধা</th>
                          <th className="py-3 px-4 font-bold">বিস্তারিত</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80">
                        <tr className="bg-white">
                          <td className="py-3 px-4 font-bold text-slate-700">Product</td>
                          <td className="py-3 px-4 font-extrabold text-slate-950">Claude Pro</td>
                        </tr>
                        <tr className="bg-orange-50/60">
                          <td className="py-3 px-4 font-bold text-slate-700">Special Price</td>
                          <td className="py-3 px-4 font-mono-tabular">
                            <span className="font-extrabold text-[#FF4D1C] text-base">৳৩,৩৯০</span>{' '}
                            <span className="text-xs font-bold text-rose-500/80 line-through ml-1.5">
                              ৳৭,৭৮০
                            </span>
                          </td>
                        </tr>
                        <tr className="bg-white">
                          <td className="py-3 px-4 font-bold text-slate-700">Usage Package</td>
                          <td className="py-3 px-4 font-bold text-emerald-700">
                            Unlimited Usage Package
                          </td>
                        </tr>
                        <tr className="bg-slate-50/70">
                          <td className="py-3 px-4 font-bold text-slate-700">Service Guarantee</td>
                          <td className="py-3 px-4 font-extrabold text-slate-950">১ বছর</td>
                        </tr>
                        <tr className="bg-white">
                          <td className="py-3 px-4 font-bold text-slate-700">Support</td>
                          <td className="py-3 px-4 font-bold text-slate-900">
                            TOOLFINIA Customer Support
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Who Should Use, Why Buy From TOOLFINIA & Official Claude Pro Poster */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 Cols: Who Should Use, Why Buy From TOOLFINIA & Final CTA */}
              <div className="lg:col-span-7 space-y-6">
                {/* Who Should Use Claude Pro? */}
                <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    <UserCheck className="w-4 h-4" />
                    <span>TARGET AUDIENCE</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                    Who Should Use Claude Pro?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      'Entrepreneurs & Business Owners',
                      'Freelancers & Digital Marketers',
                      'Software & Web Developers',
                      'Content Creators & Video Editors',
                      'UI/UX & Graphic Designers',
                      'Students & Researchers',
                      'AI Enthusiasts & Solopreneurs',
                    ].map((audience) => (
                      <div
                        key={audience}
                        className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex items-center gap-3"
                      >
                        <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {audience}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Why Buy From TOOLFINIA? */}
                <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>WHY BUY FROM TOOLFINIA?</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                    Why Buy From TOOLFINIA?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    আমাদের লক্ষ্য শুধু একটি Digital Product বিক্রি করা নয়; বরং আপনাকে একটি নির্ভরযোগ্য Digital Solution প্রদান করা।
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                      <div className="font-bold text-sm text-slate-950">
                        Reliable Service
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        নির্ভরযোগ্য সার্ভিস প্রদানের প্রতিশ্রুতি।
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                      <div className="font-bold text-sm text-slate-950">
                        1-Year Guarantee
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        নির্ধারিত শর্ত অনুযায়ী এক বছরের সার্ভিস গ্যারান্টি।
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                      <div className="font-bold text-sm text-slate-950">
                        Customer Support
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        প্রয়োজন অনুযায়ী সার্বক্ষণিক সাপোর্ট ({storeConfig.supportPhoneDisplay})।
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80">
                      <div className="font-bold text-sm text-slate-950">
                        Hassle-Free Experience
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        সহজ ও ঝামেলামুক্ত ক্রয় অভিজ্ঞতা।
                      </p>
                    </div>
                  </div>
                </div>

                {/* Ready to Experience the Power of Claude? */}
                <div className="rounded-3xl bg-[#111318] text-white p-6 sm:p-8 space-y-4 shadow-lg">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    READY TO EXPERIENCE THE POWER OF CLAUDE?
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    আপনার কাজের ধরন বদলে দিন। সময় বাঁচান। আরও বড় কিছু তৈরি করুন।
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Claude Pro এখন মাত্র{' '}
                    <strong className="text-amber-300 font-mono-tabular text-base">৳৩,৩৯০</strong>{' '}
                    <span className="line-through text-rose-400 font-mono-tabular ml-1">
                      ৳৭,৭৮০
                    </span>{' '}
                    টাকায়। ১ বছরের সার্ভিস গ্যারান্টিসহ আপনার AI Journey শুরু করুন TOOLFINIA-এর সঙ্গে।
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={scrollToRegistration}
                      className="px-6 py-3.5 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-lg shadow-[#FF4D1C]/25 transition-colors cursor-pointer"
                    >
                      <span>ORDER NOW – TOOLFINIA (৳৩,৩৯০)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Official Claude Pro Poster Card */}
              <div className="lg:col-span-5 rounded-3xl bg-[#0B0603] border border-amber-900/50 p-4 shadow-xl overflow-hidden">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 px-2 pb-3 flex items-center justify-between">
                  <span>TOOLFINIA · Claude Pro</span>
                  <span className="text-[#FF4D1C] font-mono-tabular">
                    ৳৩,৩৯০{' '}
                    <span className="line-through text-slate-400 ml-1">৳৭,৭৮০</span>
                  </span>
                </div>
                <img
                  src="/assets/aistudio/FB_IMG_1795347632736_70a2109c.jpg"
                  alt="Claude Pro – Your AI-Powered Productivity Partner | Only 3,390 BDT"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto rounded-2xl border border-white/10 block"
                />
              </div>
            </div>
          </div>
        )}

        {/* Meta Muse AI Dedicated Showcase */}
        {product.slug === 'muse-ai' && (
          <div className="mt-10 space-y-8">
            {/* 1. Choose Your Meta Muse AI Access (OPTION 01 & OPTION 02) */}
            <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-1.5">
                    <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
                    <span>CHOOSE YOUR META MUSE AI ACCESS</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
                    Choose Your Meta Muse AI Access
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    We offer two convenient options to help you get started — only{' '}
                    <strong className="text-slate-950 font-mono-tabular">৳990</strong>.
                  </p>
                </div>
                <div className="inline-flex items-baseline gap-2 px-4 py-2 rounded-2xl bg-[#FFF2EC] border border-[#FFD8C7] font-mono-tabular shrink-0">
                  <span className="text-xl font-extrabold text-[#FF4D1C]">৳990</span>
                  <span className="text-xs font-bold text-rose-500/80 line-through">৳3,500</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* OPTION 01 */}
                <div className="rounded-3xl bg-[#FAF9F6] border border-emerald-200/90 p-6 sm:p-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider">
                        OPTION 01
                      </span>
                      <span className="text-xs font-extrabold text-emerald-700">
                        No VPN Hassle
                      </span>
                    </div>
                    <div>
                      <h4 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                        Your Own Meta Muse AI Account
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        Get your own Meta Muse AI account and explore its creative capabilities without the hassle of VPN configuration.
                      </p>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-slate-200/80">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        What&apos;s Included:
                      </div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          'Your Own Meta Muse AI Account',
                          'No VPN Hassle',
                          'Convenient Access',
                          'Explore AI Video Generation',
                          'Create Motion Graphics',
                          'Explore AI Agents & Automation',
                          'Access Creative AI Capabilities',
                        ].map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs font-semibold text-slate-800"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/80">
                      <strong className="text-slate-900">Perfect For:</strong> Content creators, designers, freelancers, entrepreneurs, and AI enthusiasts.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanIdx(0);
                      scrollToRegistration();
                    }}
                    className="w-full py-3.5 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Get Your Own Account (৳990)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* OPTION 02 */}
                <div className="rounded-3xl bg-[#FAF9F6] border border-violet-200/90 p-6 sm:p-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-800 text-[11px] font-extrabold uppercase tracking-wider">
                        OPTION 02
                      </span>
                      <span className="text-xs font-extrabold text-violet-700">
                        1B – 20B Tokens
                      </span>
                    </div>
                    <div>
                      <h4 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                        Meta Muse AI Token Recharge
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        Already have access to Meta Muse AI? Get additional tokens to power your creative projects.
                      </p>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-slate-200/80">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        Flexible Token Recharge Options:
                      </div>
                      <ul className="space-y-2">
                        {[
                          'Starting from 1 Billion Tokens',
                          'Up to 20 Billion Tokens',
                          'Flexible Recharge Options',
                          'Suitable for Different Creative Workloads',
                        ].map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs font-semibold text-slate-800"
                          >
                            <Check className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/80">
                      Choose the token package that matches your requirements and keep exploring your creative possibilities.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanIdx(Math.min(1, planOptions.length - 1));
                      scrollToRegistration();
                    }}
                    className="w-full py-3.5 px-5 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Recharge Your Tokens (৳990)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Who Is Meta Muse AI For, Why Toolfinia & Official Poster */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 Cols */}
              <div className="lg:col-span-7 space-y-6">
                {/* Who Is Meta Muse AI For? */}
                <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    <UserCheck className="w-4 h-4" />
                    <span>WHO IS META MUSE AI FOR?</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                    Who Is Meta Muse AI For?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {[
                      {
                        role: 'Content Creators',
                        desc: 'Create engaging videos and visual content.',
                      },
                      {
                        role: 'Video Editors',
                        desc: 'Explore AI-assisted video and motion graphics workflows.',
                      },
                      {
                        role: 'Digital Marketers',
                        desc: 'Develop creative assets for marketing campaigns.',
                      },
                      {
                        role: 'Designers',
                        desc: 'Experiment with AI-powered visual creation.',
                      },
                      {
                        role: 'Entrepreneurs',
                        desc: 'Explore AI-driven creative and automation workflows.',
                      },
                      {
                        role: 'AI Enthusiasts',
                        desc: 'Discover new possibilities in generative AI.',
                      },
                    ].map((item) => (
                      <div
                        key={item.role}
                        className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex items-start gap-3"
                      >
                        <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-extrabold text-slate-950">
                            {item.role}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Why Get Meta Muse AI from Toolfinia? */}
                <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>WHY GET META MUSE AI FROM TOOLFINIA?</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                    Why Get Meta Muse AI from Toolfinia?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    At Toolfinia, we make premium digital products and AI-powered tools more accessible. Our goal is to help creators, professionals, and businesses discover the right digital solutions without unnecessary complications.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      'Simple Ordering Process',
                      'Convenient Account Access Options',
                      'Flexible Token Recharge',
                      'Dedicated Customer Support',
                      'Assistance Throughout Your Purchase',
                    ].map((benefit) => (
                      <div
                        key={benefit}
                        className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 flex items-center gap-2.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#FF4D1C] shrink-0" />
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ready to Explore the Future of AI Creativity? */}
                <div className="rounded-3xl bg-[#111318] text-white p-6 sm:p-8 space-y-4 shadow-lg">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C]">
                    READY TO EXPLORE THE FUTURE OF AI CREATIVITY?
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    Stop limiting your imagination. Your Ideas Deserve Better Tools.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Whether you need your own account or additional tokens, Toolfinia makes getting started easier. Get Meta Muse AI Today with Toolfinia for{' '}
                    <strong className="text-amber-300 font-mono-tabular text-base">৳990</strong>!
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={scrollToRegistration}
                      className="px-6 py-3.5 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-lg shadow-[#FF4D1C]/25 transition-colors cursor-pointer"
                    >
                      <span>Get Started Now (৳990)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <a
                      href={directWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                      <span>Contact Support</span>
                    </a>
                  </div>
                  <div className="pt-2 border-t border-white/10 text-[11px] font-bold tracking-wider uppercase text-slate-400">
                    TOOLFINIA — Premium Digital Products. Smart Tools. Endless Possibilities.
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Official Meta Muse AI Poster Card */}
              <div className="lg:col-span-5 rounded-3xl bg-[#050A24] border border-blue-900/60 p-4 shadow-xl overflow-hidden">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 px-2 pb-3 flex items-center justify-between">
                  <span>TOOLFINIA · Meta Muse AI</span>
                  <span className="text-[#FF4D1C] font-mono-tabular">
                    ৳990 <span className="line-through text-slate-400 ml-1">৳3,500</span>
                  </span>
                </div>
                <img
                  src="/assets/aistudio/file_000000003a608211801d7dbfa9dfd223_ba6a45ea.png"
                  alt="Meta Muse AI — Your Creative AI Studio for the Next Generation"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto rounded-2xl border border-white/10 block"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ==================== 3. DEDICATED REGISTRATION & PAYMENT OPTIONS SECTION ==================== */}
      <section
        ref={checkoutSectionRef}
        id="checkout-registration"
        className="py-10 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20"
      >
        <div className="rounded-[2rem] bg-white border border-slate-200/90 shadow-[0_12px_40px_rgba(15,23,42,0.06)] overflow-hidden">
          {/* Top Checkout Header */}
          <div className="bg-[#111318] text-white p-6 sm:p-8 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF4D1C] mb-1">
                <span>OFFICIAL ONE-PAGE REGISTRATION &amp; CHECKOUT</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                রেজিস্ট্রেশন ও পেমেন্ট সম্পন্ন করুন — {product.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                নিচের বাম পাশে আপনার রেজিস্ট্রেশন তথ্য দিন এবং ডান পাশে বিকাশ/নগদ পেমেন্ট অপশন সিলেক্ট করে অর্ডার কনফার্ম করুন।
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-left md:text-right shrink-0 font-mono-tabular">
              <div className="text-[11px] font-semibold uppercase text-slate-400">
                Total Payable Amount
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#FF4D1C]">
                ৳{currentPlan.priceBdt.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-300">{currentPlan.label}</div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isOutOfStock ? (
              <motion.div
                key="out-of-stock-notice"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-8 sm:p-12 max-w-xl mx-auto text-center space-y-5"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold uppercase tracking-wider">
                  Stock Out · বর্তমানে স্টক শেষ
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
                  এই প্রোডাক্টটি বর্তমানে স্টক আউট রয়েছে
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <strong>{product.name}</strong> বর্তমানে স্টক আউট রয়েছে। অনুগ্রহ করে আমাদের অ্যাক্টিভ ইন-স্টক প্রোডাক্টগুলো দেখুন অথবা স্টক আপডেট পেতে WhatsApp-এ যোগাযোগ করুন।
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onBackToCatalog}
                    className="px-6 py-3 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>অন্যান্য ইন-স্টক প্রোডাক্ট দেখুন</span>
                  </button>
                  <a
                    href={directWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Ask on WhatsApp</span>
                  </a>
                </div>
              </motion.div>
            ) : !createdOrder ? (
              <motion.form
                key="registration-payment-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleCompleteOrder}
                className="p-6 sm:p-10"
              >
                {formError && (
                  <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-bold text-rose-700">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                  {/* LEFT COLUMN: STEP 1 — CUSTOMER REGISTRATION SECTION */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                      <div className="w-8 h-8 rounded-xl bg-[#FF4D1C] text-white flex items-center justify-center font-bold text-xs">
                        01
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-slate-950 flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-[#FF4D1C]" />
                          <span>Customer Registration Section</span>
                        </h3>
                        <p className="text-xs text-slate-500">
                          Where should we deliver your {product.categoryLabel} access?
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Your Full Name (আপনার নাম) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Tanvir Rahman"
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF4D1C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Delivery Gmail / Email Address (যে ইমেইলে অ্যাক্সেস নিবেন){' '}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF4D1C]"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        আপনার সাবস্ক্রিপশন, কোর্স, ইবুক বা গিটহাব রিপো অ্যাক্সেস এই জিমেইলে পাঠানো হবে।
                      </p>
                    </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1.5">
                            WhatsApp Number (যে নম্বরে প্রোডাক্ট ডেলিভারি নিবেন) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value);
                              if (!senderWalletNumber) {
                                setSenderWalletNumber(e.target.value);
                              }
                            }}
                            placeholder="017XXXXXXXX"
                            className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF4D1C]"
                          />
                          <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                            পেমেন্ট ভেরিফাই হওয়ার সাথে সাথে আপনার এই WhatsApp নম্বরে সরাসরি প্রোডাক্ট সার্ভ করে দেওয়া হবে।
                          </p>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1.5">
                            GitHub Username or Special Note (Optional)
                          </label>
                          <input
                            type="text"
                            value={customerNote}
                            onChange={(e) => setCustomerNote(e.target.value)}
                            placeholder={
                              product.category === 'github-repos'
                                ? 'Enter your GitHub username or delivery note...'
                                : 'Any special note for instant activation...'
                            }
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF4D1C]"
                          />
                        </div>
                      </div>

                      {/* RIGHT COLUMN: STEP 2 — PAYMENT OPTIONS & TRXID VERIFICATION */}
                      <div className="lg:col-span-6 space-y-5">
                        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                            02
                          </div>
                          <div>
                            <h3 className="font-display text-lg font-extrabold text-slate-950 flex items-center gap-2">
                              <CreditCard className="w-4 h-4 text-emerald-600" />
                              <span>Payment Option &amp; TrxID Verification</span>
                            </h3>
                            <p className="text-xs text-slate-500">
                              বিকাশ পারসোনাল বা নগদ পারসোনাল নম্বরে Send Money করে TrxID দিন
                            </p>
                          </div>
                        </div>

                        {/* Payment Option Selector */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-2">
                            Choose Mobile Banking Gateway:
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setPaymentMethod('bkash')}
                              className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                                paymentMethod === 'bkash'
                                  ? 'border-[#E2136E] bg-pink-50/70 ring-2 ring-[#E2136E]/20 shadow-xs'
                                  : 'border-slate-200 hover:border-slate-300 bg-white'
                              }`}
                            >
                              <div className="h-11 sm:h-12 px-3 py-1 rounded-xl bg-white border border-pink-100 flex items-center justify-center shadow-2xs">
                                <img
                                  src="/assets/aistudio/images__17__79f484bb.png"
                                  alt="bKash Official Logo"
                                  className="h-full w-auto object-contain select-none"
                                />
                              </div>
                              <span className="text-xs font-bold text-slate-800">
                                বিকাশ পারসোনাল (Send Money)
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPaymentMethod('nagad')}
                              className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                                paymentMethod === 'nagad'
                                  ? 'border-[#F7941D] bg-orange-50/70 ring-2 ring-[#F7941D]/20 shadow-xs'
                                  : 'border-slate-200 hover:border-slate-300 bg-white'
                              }`}
                            >
                              <div className="h-11 sm:h-12 px-3 py-1 rounded-xl bg-white border border-orange-100 flex items-center justify-center shadow-2xs">
                                <img
                                  src="/assets/aistudio/images__18__109ecf70.png"
                                  alt="Nagad Official Logo"
                                  className="h-full w-auto object-contain select-none"
                                />
                              </div>
                              <span className="text-xs font-bold text-slate-800">
                                নগদ পারসোনাল (Nagad - Personal)
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Active Wallet Number Box */}
                        <div
                          className={`p-4 rounded-2xl border ${
                            paymentMethod === 'bkash'
                              ? 'bg-pink-50/60 border-pink-200'
                              : 'bg-orange-50/60 border-orange-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-slate-800">
                              Send Money করুন:{' '}
                              <strong className="font-mono-tabular text-base text-slate-950">
                                ৳{currentPlan.priceBdt.toLocaleString()}
                              </strong>
                            </span>
                            <div className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center">
                              {paymentMethod === 'bkash' ? (
                                <BkashBadge className="h-7" />
                              ) : (
                                <NagadBadge className="h-7" />
                              )}
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                            <div>
                              <div
                                className={`text-[11px] font-bold ${
                                  paymentMethod === 'bkash'
                                    ? 'text-[#E2136E]'
                                    : 'text-[#F7941D]'
                                }`}
                              >
                                {paymentMethod === 'bkash'
                                  ? 'বিকাশ পারসোনাল (Send Money)'
                                  : 'নগদ পারসোনাল — Nagad Personal (Send Money)'}
                              </div>
                              <div className="text-base sm:text-xl font-extrabold font-mono-tabular text-slate-950">
                                {activeWalletNumber}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleCopyWallet}
                              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedWallet ? 'Copied!' : 'Copy Number'}</span>
                            </button>
                          </div>
                        </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">
                          Sender {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={senderWalletNumber}
                          onChange={(e) => setSenderWalletNumber(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1.5">
                          Transaction ID (TrxID) *
                        </label>
                        <input
                          type="text"
                          required
                          value={trxId}
                          onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                          placeholder="e.g. BK94X8M2QP"
                          className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm font-mono-tabular uppercase text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 px-6 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] font-extrabold text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-lg shadow-[#FF4D1C]/25 transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>
                        Complete Registration &amp; Confirm Order (৳
                        {currentPlan.priceBdt.toLocaleString()})
                      </span>
                    </button>

                    <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-1">
                      <Lock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>100% Secure Checkout · Instant Delivery Guarantee</span>
                    </div>
                  </div>
                </div>
              </motion.form>
            ) : (
              /* ORDER CONFIRMED RECEIPT VIEW */
              <motion.div
                key="order-confirmed-receipt"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="p-8 sm:p-12 max-w-2xl mx-auto space-y-6 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Registration &amp; Payment Submitted Successfully
                  </div>
                  <h3 className="font-display text-3xl font-extrabold text-slate-900 mt-1 font-mono-tabular">
                    Order ID: {createdOrder.orderId}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2">
                    ধন্যবাদ <strong className="text-slate-900">{createdOrder.customerName}</strong>! আপনার অর্ডার এবং TrxID গ্রহণ করা হয়েছে। আগামী ৫–১৫ মিনিটের মধ্যে{' '}
                    <strong className="text-[#FF4D1C]">{createdOrder.customerEmail}</strong>-এ আপনার অ্যাক্সেস পাঠিয়ে দেওয়া হবে।
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 text-left space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between pb-2 mb-1 border-b border-slate-200/80">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      <FileCheck2 className="w-4 h-4" />
                      <span>Official Digital Purchase Receipt</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-bold font-mono-tabular">
                      {createdOrder.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Order ID:</span>
                    <span className="font-mono-tabular font-extrabold text-slate-950">
                      {createdOrder.orderId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Product &amp; Validity:</span>
                    <span className="font-bold text-slate-900">
                      {createdOrder.productName} ({createdOrder.validity})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Customer Name:</span>
                    <span className="font-semibold text-slate-800">{createdOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Delivery Email:</span>
                    <span className="font-semibold text-slate-800">{createdOrder.customerEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">WhatsApp / Mobile:</span>
                    <span className="font-mono-tabular font-semibold text-slate-800">
                      {createdOrder.customerPhone}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Method:</span>
                    <span className="font-bold uppercase text-slate-800">
                      {createdOrder.paymentMethod} (৳{createdOrder.amountBdt})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Verified TrxID:</span>
                    <span className="font-mono-tabular font-bold text-[#FF4D1C]">
                      {createdOrder.trxId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Issued Timestamp:</span>
                    <span className="font-mono-tabular text-slate-600">
                      {createdOrder.createdAt}
                    </span>
                  </div>
                </div>

                {/* Official Receipt Download Button */}
                <button
                  type="button"
                  onClick={() => downloadOfficialOrderReceipt(createdOrder, storeConfig)}
                  className="w-full py-3.5 px-5 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#FF4D1C]" />
                  <span>
                    Download Official Digital Receipt (রিসিট ডাউনলোড করুন — {createdOrder.orderId})
                  </span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <a
                    href={buildWhatsAppOrderUrl(
                      storeConfig.whatsappNumber,
                      storeConfig.brandName,
                      createdOrder.productName,
                      createdOrder.validity,
                      createdOrder.amountBdt,
                      {
                        orderId: createdOrder.orderId,
                        paymentMethod: createdOrder.paymentMethod,
                        trxId: createdOrder.trxId,
                        senderNumber: createdOrder.senderWalletNumber,
                        customerName: createdOrder.customerName,
                        customerEmail: createdOrder.customerEmail,
                      }
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Get Instant Delivery on WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onNavigateTracking(createdOrder.orderId)}
                    className="py-3.5 px-4 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <SearchCheck className="w-4 h-4" />
                    <span>Track Live Order ({createdOrder.orderId})</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ==================== 4. PRODUCT LANDING PAGE FAQ SECTION ==================== */}
      <section
        ref={faqSectionRef}
        className="py-12 sm:py-16 max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
            <HelpCircle className="w-4 h-4" />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-950">
            Questions About {product.name}
          </h2>
          <p className="text-sm sm:text-base text-slate-500 mt-2">
            অর্ডার, রেজিস্ট্রেশন, পেমেন্ট এবং ডেলিভারি সংক্রান্ত সকল সাধারণ প্রশ্নের উত্তর নিচে দেওয়া হলো।
          </p>
        </div>

        <div className="space-y-3.5">
          {combinedFaqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-slate-950 hover:text-[#FF4D1C] transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#FF4D1C]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== 5. VERIFIED REVIEWS & RELATED PRODUCTS ==================== */}
      {(CUSTOMER_REVIEWS.length > 0 || relatedProducts.length > 0) && (
        <section className="pt-8 max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
          {CUSTOMER_REVIEWS.length > 0 && (
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 mb-6">
                What Happy Clients &amp; Customers Say About {storeConfig.brandName}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {CUSTOMER_REVIEWS.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200/90 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-amber-400 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <div className="w-9 h-9 rounded-full bg-[#FFF0EB] text-[#FF4D1C] font-bold text-xs flex items-center justify-center shrink-0">
                        {rev.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{rev.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {rev.role} · {rev.city}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {relatedProducts.length > 0 && (
            <div className="pt-8 border-t border-slate-200/80">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                    Explore More Digital Products
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Click any card to open its full product landing page
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onBackToCatalog}
                  className="text-xs sm:text-sm font-bold text-[#FF4D1C] hover:underline cursor-pointer"
                >
                  View All Products →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedProducts.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => {
                      onSelectProduct(rel);
                      setCreatedOrder(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#FF4D1C] transition-all flex items-center justify-between gap-4 cursor-pointer shadow-2xs hover:shadow-md"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-[#FFF0EB] border border-[#FFD8C7] p-2 flex items-center justify-center shrink-0">
                        <ProductIcon slug={rel.slug} className="w-7 h-7" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#FF4D1C]">
                          {rel.categoryLabel}
                        </div>
                        <h3 className="font-bold text-sm text-slate-950 truncate">{rel.name}</h3>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{rel.validity}</p>
                      </div>
                    </div>
                    <div className="text-right font-mono-tabular shrink-0">
                      <div className="text-base font-extrabold text-slate-950">
                        ৳{rel.priceBdt.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400 line-through">
                        ৳{rel.originalPriceBdt.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
