import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, X, ArrowUpRight } from 'lucide-react';
import { Product } from '../types';
import { ProductIcon } from './ProductIcon';

interface LiveSalesPopupProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

interface BuyerProfile {
  name: string;
  maskedEmail: string;
  city: string;
}

const BANGLADESHI_BUYERS: BuyerProfile[] = [
  { name: 'Tanvir Hasan', maskedEmail: 'tanvir.hasan***@gmail.com', city: 'Dhaka' },
  { name: 'Nusrat Jahan', maskedEmail: 'nusrat.jahan***@gmail.com', city: 'Chittagong' },
  { name: 'Mahmudul Islam', maskedEmail: 'mahmud.bd***@gmail.com', city: 'Sylhet' },
  { name: 'Farhan Ahmed', maskedEmail: 'farhan.ahmed***@gmail.com', city: 'Dhaka' },
  { name: 'Sadia Afrin', maskedEmail: 'sadia.afrin***@gmail.com', city: 'Rajshahi' },
  { name: 'Rakibul Islam', maskedEmail: 'rakib.dev***@gmail.com', city: 'Khulna' },
  { name: 'Mehedi Hasan', maskedEmail: 'mehedi.h99***@gmail.com', city: 'Gazipur' },
  { name: 'Tasnim Zara', maskedEmail: 'tasnim.zara***@gmail.com', city: 'Dhaka' },
  { name: 'Shakil Hossain', maskedEmail: 'shakil.hossain***@gmail.com', city: 'Comilla' },
  { name: 'Arifur Rahman', maskedEmail: 'arifur.rahman***@gmail.com', city: 'Sylhet' },
  { name: 'Fahim Faysal', maskedEmail: 'fahim.faysal***@gmail.com', city: 'Dhaka' },
  { name: 'Nabila Tabassum', maskedEmail: 'nabila.tab***@gmail.com', city: 'Chittagong' },
  { name: 'Sabbir Ahmed', maskedEmail: 'sabbir.codes***@gmail.com', city: 'Rangpur' },
  { name: 'Ashraful Alam', maskedEmail: 'ashraful.bd***@gmail.com', city: 'Mymensingh' },
  { name: 'Rifat Chowdhury', maskedEmail: 'rifat.chy***@gmail.com', city: 'Dhaka' },
  { name: 'Jannatul Ferdous', maskedEmail: 'jannat.ferdous***@gmail.com', city: 'Barisal' },
  { name: 'Imran Hossain', maskedEmail: 'imran.tech***@gmail.com', city: 'Narayanganj' },
  { name: 'Sumaiya Akter', maskedEmail: 'sumaiya.ak***@gmail.com', city: 'Dhaka' },
  { name: 'Nazmul Huda', maskedEmail: 'nazmul.huda***@gmail.com', city: 'Bogra' },
  { name: 'Tarek Aziz', maskedEmail: 'tarek.aziz***@gmail.com', city: 'Chittagong' },
  { name: 'Kamrul Hasan', maskedEmail: 'kamrul.ui***@gmail.com', city: 'Dhaka' },
  { name: 'Mim Chowdhury', maskedEmail: 'mim.chowdhury***@gmail.com', city: 'Sylhet' },
  { name: 'Zahid Hasan', maskedEmail: 'zahid.pro***@gmail.com', city: 'Rajshahi' },
  { name: 'Arman Malik', maskedEmail: 'arman.malik***@gmail.com', city: 'Dhaka' },
];

const TIME_LABELS = [
  'Just now',
  '1 min ago',
  '2 mins ago',
  '3 mins ago',
  'Just purchased',
];

const RANDOM_DELAY_POOL_MS = [
  30 * 1000,
  45 * 1000,
  90 * 1000,
  120 * 1000,
  180 * 1000,
  240 * 1000,
  300 * 1000,
];

export const LiveSalesPopup: React.FC<LiveSalesPopupProps> = ({
  products,
  onSelectProduct,
}) => {
  const [visible, setVisible] = useState(false);
  const [currentSale, setCurrentSale] = useState<{
    buyer: BuyerProfile;
    product: Product;
    timeLabel: string;
  } | null>(null);

  const pickRandomSale = useCallback(() => {
    const activeProducts = (products || []).filter(
      (p) => p.inStock && (typeof p.stockQuantity !== 'number' || p.stockQuantity > 0)
    );
    if (activeProducts.length === 0) return null;
    const randomBuyer =
      BANGLADESHI_BUYERS[Math.floor(Math.random() * BANGLADESHI_BUYERS.length)];
    const randomProduct =
      activeProducts[Math.floor(Math.random() * activeProducts.length)];
    const randomTime =
      TIME_LABELS[Math.floor(Math.random() * TIME_LABELS.length)];
    return {
      buyer: randomBuyer,
      product: randomProduct,
      timeLabel: randomTime,
    };
  }, [products]);

  useEffect(() => {
    let showTimerId: number | undefined;
    let hideTimerId: number | undefined;
    let isCancelled = false;

    const scheduleNextPopup = (delayMs: number) => {
      showTimerId = window.setTimeout(() => {
        if (isCancelled) return;
        const nextSale = pickRandomSale();
        if (nextSale) {
          setCurrentSale(nextSale);
          setVisible(true);
        }

        hideTimerId = window.setTimeout(() => {
          if (isCancelled) return;
          setVisible(false);

          const nextDelay =
            RANDOM_DELAY_POOL_MS[
              Math.floor(Math.random() * RANDOM_DELAY_POOL_MS.length)
            ];
          scheduleNextPopup(nextDelay);
        }, 7500);
      }, delayMs);
    };

    scheduleNextPopup(6000);

    return () => {
      isCancelled = true;
      if (showTimerId) clearTimeout(showTimerId);
      if (hideTimerId) clearTimeout(hideTimerId);
    };
  }, [pickRandomSale]);

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 pointer-events-none max-w-[calc(100vw-2rem)] sm:max-w-sm">
      <AnimatePresence>
        {visible && currentSale && (
          <motion.div
            key={`${currentSale.buyer.maskedEmail}-${currentSale.product.id}`}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/95 shadow-[0_14px_38px_rgba(15,23,42,0.14)] p-3.5 pr-9 flex items-center gap-3.5 group hover:border-[#FF4D1C]/50 transition-colors cursor-pointer"
            onClick={() => {
              onSelectProduct(currentSale.product);
              setVisible(false);
            }}
          >
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={(e) => {
                e.stopPropagation();
                setVisible(false);
              }}
              className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80 flex items-center justify-center shrink-0">
              {currentSale.product.imageUrl ? (
                <img
                  src={currentSale.product.imageUrl}
                  alt={currentSale.product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-2">
                  <ProductIcon slug={currentSale.product.slug} className="w-7 h-7" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900 truncate">
                <span className="truncate">{currentSale.buyer.name}</span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500 font-normal truncate">
                  {currentSale.buyer.city}
                </span>
              </div>

              <div className="text-[11px] font-mono-tabular text-slate-500 truncate">
                {currentSale.buyer.maskedEmail}
              </div>

              <div className="mt-1 flex items-center gap-1 text-xs font-extrabold text-[#FF4D1C] truncate">
                <span className="truncate">Purchased {currentSale.product.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>

              <div className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold text-emerald-700">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Verified Order</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-400 font-mono-tabular">
                  {currentSale.timeLabel}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
