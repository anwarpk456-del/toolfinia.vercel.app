import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  ArrowRight,
  Check,
  Calculator,
  CheckCircle2,
  Star,
  Sparkles,
} from 'lucide-react';
import { Product, StoreConfig } from '../types';
import { ProductIcon, BkashBadge, NagadBadge } from './ProductIcon';
import { CUSTOMER_REVIEWS, FAQ_ITEMS } from '../data/products';

interface GeminiHighlightSectionProps {
  storeConfig: StoreConfig;
  geminiProduct: Product;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onExploreCatalog: () => void;
}

const ORDER_STEPS = [
  {
    stepNumber: '01',
    title: 'Choose Product & Open Landing Page',
    bnTitle: 'পছন্দের প্রোডাক্ট বা কোর্সে ক্লিক করুন',
    description:
      'আমাদের ১৯টি AI Subscriptions, Video Tools, Courses, PDF Ebooks অথবা Trending GitHub Repo কার্ডে ক্লিক করে ফুল ল্যান্ডিং পেজ ওপেন করুন।',
  },
  {
    stepNumber: '02',
    title: 'Complete Registration & bKash/Nagad TrxID',
    bnTitle: 'রেজিস্ট্রেশন ও বিকাশ/নগদ TrxID দিন',
    description:
      'ল্যান্ডিং পেজের রেজিস্ট্রেশন সেকশনে আপনার নাম, ইমেইল ও ফোন নম্বর দিন এবং বিকাশ বা নগদ পার্সোনাল নম্বরে Send Money করে TrxID সাবমিট করুন।',
  },
  {
    stepNumber: '03',
    title: 'Get Instant Delivery in 5–15 Minutes',
    bnTitle: '৫–১৫ মিনিটে ইমেইল ও WhatsApp-এ ডেলিভারি পান',
    description:
      'অর্ডার কনফার্ম করার ৫ থেকে ১৫ মিনিটের মধ্যে আপনার পার্সোনাল Gmail এবং WhatsApp-এ সম্পূর্ণ অ্যাক্সেস ও ওয়ারেন্টি পাঠিয়ে দেওয়া হবে।',
  },
];

export const GeminiHighlightSection: React.FC<GeminiHighlightSectionProps> = ({
  storeConfig,
  geminiProduct,
  allProducts,
  onSelectProduct,
  onExploreCatalog,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const calculatorProducts = useMemo(
    () => allProducts.filter((p) => p.inStock).slice(0, 6),
    [allProducts]
  );
  const [selectedCalcIds, setSelectedCalcIds] = useState<string[]>([
    'prod-1',
    'prod-2',
    'prod-14',
  ]);

  const toggleCalcProduct = (id: string) => {
    setSelectedCalcIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const calcTotals = useMemo(() => {
    const chosen = allProducts.filter((p) => selectedCalcIds.includes(p.id));
    const toolfiniaTotal = chosen.reduce((sum, p) => sum + p.priceBdt, 0);
    const officialTotal = chosen.reduce((sum, p) => sum + p.originalPriceBdt, 0);
    const savedBdt = Math.max(0, officialTotal - toolfiniaTotal);
    const savedPct = officialTotal > 0 ? Math.round((savedBdt / officialTotal) * 100) : 0;
    return { chosen, toolfiniaTotal, officialTotal, savedBdt, savedPct };
  }, [allProducts, selectedCalcIds]);

  return (
    <>
      {/* 1. REAL RESULTS & BY THE NUMBERS + SAVINGS CALCULATOR (Matches Reference Bento UI) */}
      <section
        id="savings-calculator"
        className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 border-t border-slate-200/80"
      >
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
            <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
            <span>REAL VALUE &amp; SMART SAVINGS</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-950 leading-tight max-w-xl">
            আমাদের কাস্টমাররা শুধু কেনে না — হাজার টাকা সাশ্রয় ও ইনকাম করে
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column (7 cols): Interactive Live Savings Calculator Card */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/85 p-6 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#FFF0EB] text-[#FF4D1C] text-xs font-extrabold uppercase tracking-wider mb-3">
                <Calculator className="w-3.5 h-3.5" />
                <span>LIVE BDT SAVINGS CALCULATOR</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                হিসাব করে দেখুন {storeConfig.brandName}-এ আপনার কত টাকা সাশ্রয় হচ্ছে
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                নিচের প্রোডাক্টগুলোতে ক্লিক করে দেখুন অফিশিয়াল রেগুলার দামের তুলনায় আপনি কত কম দামে পাচ্ছেন:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                {calculatorProducts.map((item) => {
                  const isSelected = selectedCalcIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCalcProduct(item.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-[#FFF8F5] border-[#FF4D1C] shadow-2xs'
                          : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shrink-0">
                          <ProductIcon slug={item.slug} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 font-mono-tabular">
                            ৳{item.priceBdt.toLocaleString()}{' '}
                            <span className="line-through text-slate-400">
                              ৳{item.originalPriceBdt.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#FF4D1C] text-white'
                            : 'border border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Summary Bar inside Left Card */}
            <div className="p-5 rounded-2xl bg-slate-950 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400">
                  Selected ({calcTotals.chosen.length} items) · Regular: ৳
                  {calcTotals.officialTotal.toLocaleString()}
                </div>
                <div className="flex items-baseline gap-3 mt-1 font-mono-tabular">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white">
                    ৳{calcTotals.toolfiniaTotal.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">
                    আপনি সাশ্রয় করছেন ৳{calcTotals.savedBdt.toLocaleString()} ({calcTotals.savedPct}% OFF)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectProduct(calcTotals.chosen[0] || geminiProduct)}
                className="px-5 py-3 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>এখনই অর্ডার করুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column (5 cols): Stacked Dark Stats Card + Warm Guarantee Card (Exact Reference Layout) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {/* Dark "BY THE NUMBERS" Card */}
            <div className="rounded-3xl bg-[#111318] text-white p-6 sm:p-8 space-y-5 shadow-lg">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-[#FF4D1C]" />
                <span>BY THE NUMBERS</span>
              </div>

              <div className="divide-y divide-white/10">
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <span className="font-display text-3xl sm:text-4xl font-extrabold font-mono-tabular text-white">
                    3,500+
                  </span>
                  <span className="text-xs sm:text-sm text-slate-400 font-medium">
                    হ্যাপি কাস্টমারস ও ক্লায়েন্ট
                  </span>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <span className="font-display text-3xl sm:text-4xl font-extrabold font-mono-tabular text-white">
                    19+ Tools
                  </span>
                  <span className="text-xs sm:text-sm text-slate-400 font-medium">
                    AI, কোর্স, ইবুক ও গিটহাব রিপো
                  </span>
                </div>
                <div className="pt-3.5 flex items-baseline justify-between gap-4">
                  <span className="font-display text-3xl sm:text-4xl font-extrabold font-mono-tabular text-[#FF4D1C]">
                    5–15 Min
                  </span>
                  <span className="text-xs sm:text-sm text-slate-400 font-medium">
                    ইনস্ট্যান্ট ডেলিভারি ও ফুল ওয়ারেন্টি
                  </span>
                </div>
              </div>
            </div>

            {/* Warm Peach Guarantee Card */}
            <div className="rounded-3xl bg-[#FFF2EC] border border-[#FFD8C7] p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="w-10 h-10 rounded-full bg-[#FF4D1C] text-white flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                  লাইফটাইম অ্যাক্সেস + ফুল ওয়ারেন্টি ও প্রাইভেট সাপোর্ট
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  একবার অর্ডার করলে পাচ্ছেন ১০০% ভেরিফায়েড পার্সোনাল অ্যাক্সেস, গুগল ড্রাইভ ভল্ট এবং ২৪/৭ সরাসরি WhatsApp কাস্টমার সাপোর্ট।
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#FF4D1C] hover:underline cursor-pointer"
                >
                  <span>সকল প্রোডাক্ট দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW TO ORDER — 3 CLEAN STEPS */}
      <section
        id="how-to-order"
        className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 border-t border-slate-200/80"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
              <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
              <span>SIMPLE 3-STEP CHECKOUT</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-950">
              মাত্র ৩টি সহজ ধাপে অর্ডার ও অ্যাক্টিভেশন সম্পন্ন করুন
            </h2>
          </div>
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs font-bold text-slate-700">
            <BkashBadge className="h-6" />
            <span className="text-slate-300">|</span>
            <NagadBadge className="h-6" />
            <span className="text-slate-300">|</span>
            <span>Instant Send Money Checkout</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ORDER_STEPS.map((step) => (
            <div
              key={step.stepNumber}
              className="rounded-3xl bg-white border border-slate-200/85 p-6 sm:p-7 flex flex-col justify-between shadow-[0_4px_20px_rgba(15,23,42,0.03)]"
            >
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#FFF0EB] text-[#FF4D1C] font-mono-tabular font-black text-base flex items-center justify-center mb-5">
                  {step.stepNumber}
                </div>
                <div className="text-xs font-bold text-[#FF4D1C]">{step.bnTitle}</div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 mt-1">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CUSTOMER VOICES (Matches Reference Screenshot "শিক্ষার্থীরা যা বলছেন" Section) */}
      <section className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 border-t border-slate-200/80">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
            <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
            <span>HAPPY CUSTOMERS &amp; CLIENT VOICES</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-950">
            আমাদের সাকসেসফুল ক্লায়েন্ট ও কাস্টমাররা যা বলছেন
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CUSTOMER_REVIEWS.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl bg-white border border-slate-200/85 p-6 flex flex-col justify-between shadow-[0_4px_20px_rgba(15,23,42,0.03)]"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#FFF0EB] text-[#FF4D1C] font-display font-bold text-xs flex items-center justify-center shrink-0">
                  {review.initials}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs sm:text-sm text-slate-950 truncate">
                    {review.name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {review.purchasedItem}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FREQUENTLY ASKED QUESTIONS */}
      <section
        id="faq"
        className="py-16 sm:py-24 max-w-4xl mx-auto px-4 sm:px-6 border-t border-slate-200/80"
      >
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
            <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-950">
            সচরাচর জিজ্ঞাসিত প্রশ্নসমূহ (FAQ)
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-slate-950 hover:text-[#FF4D1C] transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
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
                      <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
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
    </>
  );
};
