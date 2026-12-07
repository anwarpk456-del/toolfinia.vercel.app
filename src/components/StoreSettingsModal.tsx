import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { StoreConfig } from '../types';
import { DEFAULT_STORE_CONFIG } from '../data/products';

interface StoreSettingsModalProps {
  isOpen: boolean;
  storeConfig: StoreConfig;
  onClose: () => void;
  onSaveConfig: (newConfig: StoreConfig) => void;
}

export const StoreSettingsModal: React.FC<StoreSettingsModalProps> = ({
  isOpen,
  storeConfig,
  onClose,
  onSaveConfig,
}) => {
  const [formData, setFormData] = useState<StoreConfig>(storeConfig);

  useEffect(() => {
    setFormData(storeConfig);
  }, [storeConfig, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(formData);
    onClose();
  };

  const handleReset = () => {
    setFormData(DEFAULT_STORE_CONFIG);
    onSaveConfig(DEFAULT_STORE_CONFIG);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-violet-50/70 border-b border-violet-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4 text-violet-700" />
                <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                  Brand, Hotline &amp; bKash/Nagad Setup
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                এখানে আপনার নিজের ব্র্যান্ডের নাম, WhatsApp নম্বর এবং bKash ও Nagad পার্সোনাল নম্বর বসিয়ে দিন। সেভ করার সাথে সাথে পুরো ওয়েবসাইটে এবং চেকআউট ফর্মে আপনার তথ্য আপডেট হয়ে যাবে।
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Store Brand Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.brandName}
                  onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                  placeholder="e.g. Toolfinia"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-violet-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    WhatsApp Number (with 880) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.whatsappNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, whatsappNumber: e.target.value })
                    }
                    placeholder="8801871138927"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-violet-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Display Hotline Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.supportPhoneDisplay}
                    onChange={(e) =>
                      setFormData({ ...formData, supportPhoneDisplay: e.target.value })
                    }
                    placeholder="01871-138927"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#E2136E] mb-1">
                    bKash Personal Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.bkashNumber}
                    onChange={(e) => setFormData({ ...formData, bkashNumber: e.target.value })}
                    placeholder="01871-138927"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#E2136E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#F7941D] mb-1">
                    Nagad Personal Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nagadNumber}
                    onChange={(e) => setFormData({ ...formData, nagadNumber: e.target.value })}
                    placeholder="01871-138927"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#F7941D]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Default</span>
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Brand &amp; Payment Info</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
