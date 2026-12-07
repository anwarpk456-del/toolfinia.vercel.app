import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Users,
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
  Headphones,
} from 'lucide-react';
import { Product, ProductCategory, StoreConfig } from '../types';

interface HeroSectionProps {
  storeConfig: StoreConfig;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onExploreCatalog: (category?: ProductCategory) => void;
  onNavigateTracking: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreCatalog,
}) => {
  return (
    <section className="relative pt-6 pb-12 sm:pt-12 sm:pb-16 overflow-hidden">
      {/* Subtle Ambient Background Accents */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] bg-gradient-to-tr from-[#FF4D1C]/8 via-amber-400/6 to-emerald-400/5 blur-3xl rounded-full -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Main 2-Column Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column (6 cols): High-Impact Bengali + English Pitch */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Orange Kicker Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF0EB] border border-[#FFD6C9] text-[#FF4D1C] text-xs font-extrabold tracking-wide shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#FF4D1C] animate-pulse" />
              <span>৫–১৫ মিনিটে ইনস্ট্যান্ট ডেলিভারি · ১০০% ফুল ওয়ারেন্টি</span>
            </div>

            {/* Display Headline */}
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-950 leading-[1.16]">
              ভবিষ্যতের ডিজিটাল টুলস ও স্কিল —{' '}
              <span className="text-brand-orange">আজই আপনার হাতের মুঠোয়</span>
            </h1>

            {/* Subtitle */}
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
              শুধুমাত্র প্রোডাক্ট বিক্রি নয়—আমাদের লক্ষ্য সঠিক AI Subscriptions, Video &amp; Editing Tools, Courses, PDF Ebooks এবং Trending GitHub Repo দিয়ে আপনার কাজের গতি ও অনলাইন ইনকাম ১০ গুণ বাড়িয়ে দেওয়া।
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onExploreCatalog('all')}
                className="px-7 py-4 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2.5 shadow-lg shadow-[#FF4D1C]/25 transition-all cursor-pointer"
              >
                <span>সকল প্রোডাক্ট ও কোর্স দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onExploreCatalog('github-repos')}
                className="px-6 py-4 rounded-full bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/90 font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors shadow-2xs cursor-pointer"
              >
                <span>Trending GitHub Repos</span>
              </button>
            </div>

            {/* Social Proof Row */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600">
              <div className="flex -space-x-2">
                {['TR', 'SI', 'MH', 'FY'].map((initials, idx) => (
                  <div
                    key={initials}
                    className={`w-8 h-8 rounded-full border-2 border-[#FAF9F6] flex items-center justify-center text-[11px] font-bold text-white ${
                      idx % 2 === 0 ? 'bg-slate-900' : 'bg-[#FF4D1C]'
                    }`}
                  >
                    {initials}
                  </div>
                ))}
              </div>
              <div>
                <span className="font-bold text-slate-950">3,500+ Happy Customers</span> ইতিমধ্যে বিকাশ ও নগদের মাধ্যমে ইনস্ট্যান্ট অ্যাক্সেস নিয়েছেন
              </div>
            </div>
          </motion.div>

          {/* Right Column (6 cols): Premium Hero Image Showcase + 4 Stat Cards */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-3.5 sm:space-y-4"
          >
            {/* Top 2 Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Top Left Card: 3,500+ Active Happy Customers */}
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="p-4 sm:p-5 rounded-[24px] bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex items-center gap-3.5 sm:gap-4"
              >
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0 shadow-inner">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#FF4D1C] tracking-tight">
                    3,500+ Active
                  </div>
                  <div className="font-display font-extrabold text-sm sm:text-lg text-slate-950 leading-snug">
                    Happy
                    <br />
                    Customers
                  </div>
                </div>
              </motion.div>

              {/* Top Right Card: 100% Verified Successful Clients */}
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="p-4 sm:p-5 rounded-[24px] bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex items-center gap-3.5 sm:gap-4"
              >
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0 shadow-inner">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#FF4D1C] tracking-tight">
                    100% Verified
                  </div>
                  <div className="font-display font-extrabold text-sm sm:text-lg text-slate-950 leading-snug">
                    Successful
                    <br />
                    Clients
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Center Premium Hero Image Card */}
            <div className="relative rounded-[28px] bg-white border border-slate-200/90 shadow-[0_16px_44px_rgba(15,23,42,0.06)] overflow-hidden group">
              {/* Architectural Subtle Grid Background */}
              <div className="absolute inset-0 hero-grid-pattern opacity-85 pointer-events-none" />

              {/* Soft Warm Radial Aura Behind Community Group */}
              <div className="absolute inset-x-8 top-6 bottom-0 bg-gradient-to-t from-[#FFF0EB]/70 via-amber-50/30 to-transparent rounded-full blur-2xl pointer-events-none" />

              {/* Floating Top-Left Trust Pill */}
              <div className="hidden sm:inline-flex absolute top-4 left-4 z-20 items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-sm text-[11px] font-bold text-slate-800">
                <Sparkles className="w-3.5 h-3.5 text-[#FF4D1C]" />
                <span>Bangladesh&apos;s #1 Digital Marketplace</span>
              </div>

              {/* Floating Top-Right Rating Pill */}
              <div className="hidden sm:inline-flex absolute top-4 right-4 z-20 items-center gap-1 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-sm text-[11px] font-extrabold text-slate-900">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>4.9/5 Rating</span>
              </div>

              {/* Main Hero Image (Students / Creators Celebrating) */}
              <div className="relative z-10 pt-5 sm:pt-8 px-3 sm:px-6 pb-2 flex items-end justify-center">
                <img
                  src="/assets/aistudio/students-group-DX74nuX6_bdf52671.png"
                  alt="Toolfinia Happy Customers & Successful Learners"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[540px] h-auto object-contain select-none drop-shadow-[0_14px_24px_rgba(15,23,42,0.10)] transition-transform duration-500 group-hover:scale-[1.015]"
                />
              </div>

              {/* Bottom Subtle Accent Line */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#FF4D1C] via-amber-500 to-emerald-500 opacity-90" />
            </div>

            {/* Bottom 2 Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Bottom Left Card: 5–15 Min Delivery Happy Clients */}
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="p-4 sm:p-5 rounded-[24px] bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex items-center gap-3.5 sm:gap-4"
              >
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-inner">
                  <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-600 tracking-tight leading-snug">
                    5–15 Min
                    <br />
                    Delivery
                  </div>
                  <div className="font-display font-extrabold text-sm sm:text-lg text-slate-950 leading-snug mt-0.5">
                    Happy Clients
                  </div>
                </div>
              </motion.div>

              {/* Bottom Right Card: Full Warranty Successful Customers */}
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="p-4 sm:p-5 rounded-[24px] bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex items-center gap-3.5 sm:gap-4"
              >
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0 shadow-inner">
                  <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-[#FF4D1C] tracking-tight">
                    Full Warranty
                  </div>
                  <div className="font-display font-extrabold text-sm sm:text-lg text-slate-950 leading-snug">
                    Successful
                    <br />
                    Customers
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Bottom 4-Card Feature Highlight Strip */}
        <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-950">
                19+ Digital Products
              </div>
              <div className="text-xs text-slate-500">AI, কোর্স, ইবুক ও রিপো</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-950">
                3,500+
              </div>
              <div className="text-xs text-slate-500">Active Happy Customers</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-950">
                100% Warranty
              </div>
              <div className="text-xs text-slate-500">Full Term Replacement</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFF0EB] text-[#FF4D1C] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-950">
                5–15 Min Delivery
              </div>
              <div className="text-xs text-slate-500">24/7 WhatsApp Support</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
