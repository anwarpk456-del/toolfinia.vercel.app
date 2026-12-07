import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { StoreConfig } from '../types';

interface FloatingSocialDockProps {
  storeConfig: StoreConfig;
}

export const WhatsAppOfficialLogo: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M16.004 3.2c-7.072 0-12.8 5.728-12.8 12.8 0 2.256.592 4.464 1.712 6.416L3.2 28.8l6.56-1.712a12.74 12.74 0 0 0 6.244 1.616h.005c7.067 0 12.795-5.728 12.795-12.8 0-3.42-1.333-6.635-3.749-9.051A12.715 12.715 0 0 0 16.004 3.2zm0 23.344h-.004a10.6 10.6 0 0 1-5.403-1.477l-.388-.23-3.892 1.018 1.04-3.792-.252-.402a10.566 10.566 0 0 1-1.625-5.657c0-5.845 4.756-10.602 10.606-10.602 2.832 0 5.494 1.104 7.496 3.107a10.533 10.533 0 0 1 3.102 7.499c0 5.849-4.756 10.536-10.68 10.536zm5.816-7.942c-.318-.16-1.886-.93-2.178-1.037-.292-.106-.505-.16-.717.16-.212.319-.823 1.036-1.009 1.249-.186.212-.372.239-.69.08-.319-.16-1.345-.496-2.562-1.581-.947-.844-1.586-1.888-1.772-2.207-.186-.319-.02-.491.14-.65.143-.143.318-.372.478-.558.159-.186.212-.319.318-.532.107-.212.053-.398-.026-.558-.08-.16-.717-1.727-.983-2.365-.258-.621-.522-.537-.717-.547l-.611-.01c-.212 0-.558.08-.85.398-.292.319-1.115 1.09-1.115 2.658 0 1.568 1.142 3.083 1.301 3.296.16.212 2.247 3.431 5.444 4.811.76.329 1.354.525 1.817.672.764.242 1.459.208 2.009.126.613-.091 1.886-.771 2.151-1.515.266-.744.266-1.382.186-1.515-.08-.133-.292-.212-.611-.372z" />
  </svg>
);

export const TelegramOfficialLogo: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

export const InstagramOfficialLogo: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

export const FloatingSocialDock: React.FC<FloatingSocialDockProps> = ({
  storeConfig,
}) => {
  // Closed by default — only opens when the user clicks the WhatsApp button
  const [isExpanded, setIsExpanded] = useState(false);
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isExpanded) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isExpanded]);

  const rawDigits = (storeConfig.whatsappNumber || '8801923759961').replace(
    /[^0-9]/g,
    ''
  );
  const cleanPhone =
    !rawDigits ||
    rawDigits.includes('1871138927') ||
    rawDigits.includes('1755758222') ||
    rawDigits === '0192379961' ||
    rawDigits === '880192379961'
      ? '8801923759961'
      : rawDigits.startsWith('880')
      ? rawDigits
      : `88${rawDigits}`;

  const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hello ${storeConfig.brandName}, I want to order or get customer support.`
  )}`;
  const telegramHref =
    storeConfig.telegramUrl &&
    !storeConfig.telegramUrl.includes('1871138927') &&
    !storeConfig.telegramUrl.includes('1755758222')
      ? storeConfig.telegramUrl
      : `https://t.me/+${cleanPhone}`;
  const instagramHref = storeConfig.instagramUrl || 'https://www.instagram.com/';

  return (
    <div
      ref={dockRef}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2.5"
    >
      {/* Expandable Social Popup Card (WhatsApp, Telegram, Instagram) — only shown when clicked */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/95 shadow-[0_14px_38px_rgba(15,23,42,0.14)] p-2 flex flex-col gap-1.5 min-w-[205px]"
          >
            <div className="flex items-center justify-between px-2.5 py-1 border-b border-slate-100">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Connect With Us
              </span>
              <button
                type="button"
                aria-label="Close social menu"
                onClick={() => setIsExpanded(false)}
                className="w-5 h-5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            {/* 1. Direct WhatsApp Button (Hidden Number) */}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsExpanded(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366] text-slate-900 hover:text-white transition-all group"
            >
              <span className="w-8 h-8 rounded-lg bg-[#25D366] group-hover:bg-white/20 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <WhatsAppOfficialLogo className="w-5 h-5" />
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-extrabold">WhatsApp Support</div>
                <div className="text-[10px] text-emerald-700 group-hover:text-white/90 font-semibold mt-0.5">
                  24/7 Live Chat
                </div>
              </div>
            </a>

            {/* 2. Telegram Button (Hidden URL) */}
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsExpanded(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#229ED9] text-slate-800 hover:text-white transition-all group"
            >
              <span className="w-8 h-8 rounded-lg bg-[#229ED9] group-hover:bg-white/20 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <TelegramOfficialLogo className="w-4 h-4" />
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-bold">Telegram</div>
                <div className="text-[10px] text-slate-500 group-hover:text-white/90">
                  Official Channel
                </div>
              </div>
            </a>

            {/* 3. Instagram Button (Hidden URL) */}
            <a
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsExpanded(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gradient-to-r hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] text-slate-800 hover:text-white transition-all group"
            >
              <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] group-hover:bg-white/20 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <InstagramOfficialLogo className="w-4 h-4" />
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-bold">Instagram</div>
                <div className="text-[10px] text-slate-500 group-hover:text-white/90">
                  Follow Updates
                </div>
              </div>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Trigger Button — stays closed until clicked */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-label="Open WhatsApp, Telegram & Instagram contact popup"
        aria-expanded={isExpanded}
        className="relative w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(37,211,102,0.42)] hover:scale-105 transition-all duration-200 cursor-pointer"
      >
        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-white animate-pulse" />
        <WhatsAppOfficialLogo className="w-8 h-8" />
      </button>
    </div>
  );
};
