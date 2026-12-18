import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { StoreConfig, ProductCategory } from '../types';

interface NavbarProps {
  storeConfig: StoreConfig;
  activeView: 'home' | 'product' | 'tracking';
  ordersCount: number;
  onNavigateHome: (sectionId?: string, categoryFilter?: ProductCategory) => void;
  onNavigateTracking: () => void;
  onOpenClaudeLanding?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  storeConfig,
  activeView,
  ordersCount,
  onNavigateHome,
  onNavigateTracking,
  onOpenClaudeLanding,
}) => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 pt-3 pb-2 px-4 sm:px-6 bg-[#FAF9F6]/85 backdrop-blur-md"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-6 px-5 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_16px_rgba(15,23,42,0.04)]">
        {/* Zone 1: Single text element wordmark */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigateHome()}
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 hover:text-[#FF4D1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {storeConfig.brandName}
        </motion.button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onNavigateHome('products', 'all')}
            className={`relative py-1 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'home' ? 'text-slate-950 font-bold' : ''
            }`}
          >
            <span>Catalog</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('products', 'courses')}
            className="py-1 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Courses &amp; Ebooks
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('products', 'github-repos')}
            className="py-1 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            GitHub Repos
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenClaudeLanding) {
                onOpenClaudeLanding();
              } else {
                onNavigateHome('savings-calculator');
              }
            }}
            className="py-1 font-semibold text-[#FF4D1C] hover:text-[#e03e10] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Claude Plans
          </button>
          <button
            type="button"
            onClick={onNavigateTracking}
            className={`relative py-1 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'tracking' ? 'text-[#FF4D1C] font-bold' : ''
            }`}
          >
            <span>Track Order ({ordersCount})</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary customer-facing action */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigateHome('products', 'all')}
            className="px-4.5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#FF4D1C] hover:bg-[#e03e10] rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 shadow-sm shadow-[#FF4D1C]/25"
          >
            <span>Explore Store</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};
