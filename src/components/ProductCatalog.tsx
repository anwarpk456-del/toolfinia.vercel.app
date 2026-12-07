import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Check,
  Search,
  ArrowRight,
  RotateCcw,
  Clock,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import { Product, ProductCategory, StoreConfig } from '../types';
import { ProductVisualBanner } from './ProductIcon';

interface ProductCatalogProps {
  products: Product[];
  storeConfig: StoreConfig;
  externalCategory?: ProductCategory;
  onSelectProduct: (product: Product) => void;
}

const CATEGORY_TABS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'ai-subscriptions', label: 'AI Subscriptions' },
  { id: 'ai-tools', label: 'AI + Video Tools' },
  { id: 'design-tools', label: 'Editing Products' },
  { id: 'productivity', label: 'Productivity & VPN' },
  { id: 'courses', label: 'Courses' },
  { id: 'ebooks', label: 'PDF Books & Ebooks' },
  { id: 'github-repos', label: 'Trending & High-Quality GitHub Repo Collection' },
];

interface CleanProductCardProps {
  product: Product;
  index: number;
  onSelectProduct: (product: Product) => void;
}

const CleanProductCard: React.FC<CleanProductCardProps> = ({
  product,
  index,
  onSelectProduct,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [3.5, -3.5]), springConfig);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-3.5, 3.5]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const soldText = product.soldCountLabel || '320+ Sold';
  const isOutOfStock =
    !product.inStock ||
    (typeof product.stockQuantity === 'number' && product.stockQuantity <= 0);

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{
        duration: 0.32,
        delay: (index % 3) * 0.04,
        ease: [0.16, 1, 0.3, 1],
        layout: { type: 'spring', stiffness: 320, damping: 30 },
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelectProduct(product)}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1100,
      }}
      whileHover={{ y: -6 }}
      className={`group rounded-2xl bg-white border ${
        isOutOfStock
          ? 'border-slate-200/80 opacity-90'
          : 'border-slate-200/85 hover:border-[#FF4D1C]/40'
      } shadow-[0_4px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_38px_rgba(15,23,42,0.09)] overflow-hidden flex flex-col justify-between transition-all duration-300 cursor-pointer`}
    >
      <div>
        {/* Visual Artwork Banner Header */}
        <div className="relative overflow-hidden border-b border-slate-100">
          <div className={isOutOfStock ? 'opacity-65 grayscale-[35%]' : ''}>
            <ProductVisualBanner product={product} />
          </div>
          {isOutOfStock && (
            <div className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-rose-600 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-md border border-rose-400/50">
              Stock Out
            </div>
          )}
        </div>

        {/* Card Body Content */}
        <div className="p-5 sm:p-6 pb-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-bold text-[#FF4D1C] truncate">
              {product.kickerTag || product.categoryLabel}
            </span>
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-[11px] font-extrabold uppercase tracking-wide text-rose-700 shrink-0">
                Stock Out
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-[11px] font-extrabold font-mono-tabular text-emerald-700 shrink-0">
                <Flame className="w-3 h-3 text-[#FF4D1C] fill-[#FF4D1C]" />
                <span>{soldText}</span>
              </span>
            )}
          </div>

          <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-950 leading-snug group-hover:text-[#FF4D1C] transition-colors">
            {product.name}
          </h3>

          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mt-1.5 line-clamp-2">
            {product.shortDescription}
          </p>

          {/* Compact Metadata Row (Matches Reference Card Metadata Style) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mt-4 pt-3.5 border-t border-slate-100">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{product.deliveryTime}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{product.validity}</span>
            </span>
          </div>

          {/* 3 Key Highlights */}
          <ul className="space-y-1.5 mt-3.5 pt-3 border-t border-slate-100">
            {product.features.slice(0, 3).map((feature, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-slate-600"
              >
                <Check className="w-3.5 h-3.5 text-[#FF4D1C] shrink-0 mt-0.5" />
                <span className="line-clamp-1">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Price & Signature Circular Action Button (Matches Reference UI) */}
      <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4 bg-slate-50/40">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold font-mono-tabular text-slate-950 leading-none">
              ৳{product.priceBdt.toLocaleString()}
            </span>
            {product.originalPriceBdt > product.priceBdt && (
              <span className="px-2 py-0.5 rounded-md bg-[#FFF0EB] text-[#FF4D1C] text-[10px] font-extrabold font-mono-tabular">
                {Math.round(
                  ((product.originalPriceBdt - product.priceBdt) /
                    product.originalPriceBdt) *
                    100
                )}
                % OFF
              </span>
            )}
          </div>
          {product.originalPriceBdt > product.priceBdt && (
            <div className="text-xs font-mono-tabular text-rose-500/80 line-through font-bold mt-1">
              ৳{product.originalPriceBdt.toLocaleString()}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`text-xs font-bold transition-colors ${
              isOutOfStock
                ? 'text-rose-600'
                : 'text-slate-700 group-hover:text-[#FF4D1C]'
            }`}
          >
            {isOutOfStock ? 'Stock Out' : 'বিস্তারিত ও অর্ডার'}
          </span>
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-2xs ${
              isOutOfStock
                ? 'bg-rose-50 text-rose-600'
                : 'bg-[#FFF0EB] group-hover:bg-[#FF4D1C] text-[#FF4D1C] group-hover:text-white'
            }`}
          >
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  externalCategory,
  onSelectProduct,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (externalCategory) {
      setActiveCategory(externalCategory);
    }
  }, [externalCategory]);

  const filteredProducts = useMemo(() => {
    const matched = products.filter((product) => {
      const matchesCategory =
        activeCategory === 'all' || product.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    return [...matched].sort((a, b) => {
      const aIn = a.inStock && (a.stockQuantity ?? 50) > 0 ? 0 : 1;
      const bIn = b.inStock && (b.stockQuantity ?? 50) > 0 ? 0 : 1;
      return aIn - bIn;
    });
  }, [products, activeCategory, searchQuery]);

  return (
    <section id="products" className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6">
      {/* Editorial Section Header (Matches Reference Screenshot Style) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8"
      >
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FF4D1C] mb-2">
            <span className="w-5 h-0.5 bg-[#FF4D1C] rounded-full" />
            <span>OUR PROGRAMS &amp; DIGITAL PRODUCTS</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-950 leading-tight">
            যে এআই টুলস, কোর্স ও রিসোর্সগুলো আপনার ইনকামের পথ খুলে দেবে
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-2xl">
            প্রতিটি কার্ডে ক্লিক করলেই ওপেন হবে সম্পূর্ণ প্রোডাক্ট ল্যান্ডিং পেজ — যেখানে রয়েছে রেজিস্ট্রেশন সেকশন, বিকাশ/নগদ পেমেন্ট অপশন এবং FAQ।
          </p>
        </div>

        {/* Clean Search Input */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search AI, Course, Ebook, Repo..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/90 rounded-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF4D1C] shadow-2xs transition-colors"
          />
        </div>
      </motion.div>

      {/* Clean Category Filter Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.38, delay: 0.04 }}
        className="flex flex-wrap items-center gap-2 p-2 bg-white border border-slate-200/80 rounded-2xl mb-10 shadow-2xs"
      >
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`relative px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive ? 'text-white' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeCategoryPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-[#FF4D1C] shadow-xs"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </motion.div>

      {/* Product Grid */}
      <LayoutGroup>
        <AnimatePresence mode="popLayout">
          {filteredProducts.length === 0 ? (
            <motion.div
              key="empty-catalog"
              layout
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl bg-white border border-slate-200 p-12 text-center max-w-lg mx-auto"
            >
              <p className="text-base font-bold text-slate-800">
                No products found matching &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing your search filter or browsing all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF4D1C] text-white text-xs font-bold hover:bg-[#e03e10] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show All Products</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="product-grid"
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, index) => (
                  <CleanProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    onSelectProduct={onSelectProduct}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </section>
  );
};
