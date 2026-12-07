import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import {
  Search,
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  MessageCircle,
  RotateCcw,
  Cloud,
  Download,
} from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { OrderRecord, OrderStatus, StoreConfig } from '../types';
import { ProductIcon } from './ProductIcon';
import { buildWhatsAppOrderUrl } from '../data/products';
import { db } from '../firebase';
import { downloadOfficialOrderReceipt } from '../utils/receiptGenerator';

interface OrderTrackingViewProps {
  orders: OrderRecord[];
  storeConfig: StoreConfig;
  initialSearchQuery?: string;
  onBackHome: () => void;
}

const STATUS_STEPS: OrderStatus[] = ['Pending Verification', 'Processing', 'Activated'];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  orders,
  storeConfig,
  initialSearchQuery = '',
  onBackHome,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [cloudOrder, setCloudOrder] = useState<OrderRecord | null>(null);
  const [isLookingUpCloud, setIsLookingUpCloud] = useState(false);

  // Real-time Firestore listener when user types an Order ID (e.g., ORD-90412)
  useEffect(() => {
    const trimmed = searchQuery.trim().toUpperCase();
    if (!trimmed.startsWith('ORD-') || trimmed.length < 6) {
      setCloudOrder(null);
      setIsLookingUpCloud(false);
      return;
    }

    setIsLookingUpCloud(true);
    const trackingRef = doc(db, 'orderTracking', trimmed);
    const unsubscribe = onSnapshot(
      trackingRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setCloudOrder({
            orderId: data.orderId,
            productId: data.productId,
            productSlug: data.productSlug,
            productName: data.productName,
            validity: data.validity,
            amountBdt: data.amountBdt,
            paymentMethod: data.paymentMethod,
            customerEmail: data.customerEmailMasked || 'Verified Customer Email',
            customerPhone: 'Verified Customer Phone',
            senderWalletNumber: data.senderWalletMasked || 'Verified Wallet',
            trxId: data.trxId,
            status: data.status,
            createdAt: data.createdAt,
            activationNote: data.activationNote,
          });
        } else {
          setCloudOrder(null);
        }
        setIsLookingUpCloud(false);
      },
      () => {
        setIsLookingUpCloud(false);
      }
    );

    return () => unsubscribe();
  }, [searchQuery]);

  const combinedOrders = useMemo(() => {
    const map = new Map<string, OrderRecord>();
    for (const o of orders) {
      map.set(o.orderId, o);
    }
    if (cloudOrder) {
      const existing = map.get(cloudOrder.orderId);
      map.set(cloudOrder.orderId, {
        ...existing,
        ...cloudOrder,
        customerEmail: existing?.customerEmail || cloudOrder.customerEmail,
        customerPhone: existing?.customerPhone || cloudOrder.customerPhone,
      });
    }
    return Array.from(map.values());
  }, [orders, cloudOrder]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return combinedOrders;
    return combinedOrders.filter(
      (o) =>
        o.orderId.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.trxId.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q)
    );
  }, [combinedOrders, searchQuery]);

  return (
    <div className="py-10 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <motion.button
          type="button"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-violet-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {storeConfig.brandName} Storefront</span>
        </motion.button>
      </div>

      {/* Header & Search Box */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 mb-8 shadow-2xs"
      >
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-700 mb-2">
            <Cloud className="w-3.5 h-3.5" />
            <span>Real-Time Order Verification</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
            Customer Order Tracking
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            আপনার অর্ডারের বর্তমান অবস্থা জানতে আপনার <strong className="text-slate-800">Order ID (যেমন ORD-90412)</strong>,{' '}
            <strong className="text-slate-800">Gmail</strong>, অথবা{' '}
            <strong className="text-slate-800">TrxID</strong> দিয়ে সার্চ করুন।
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Order ID (ORD-90412), Gmail, Phone, or TrxID..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-violet-600"
            />
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-5 py-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Show All ({combinedOrders.length})</span>
            </button>
          )}
        </div>

        {/* Recent live orders quick-fill buttons */}
        {(combinedOrders.length > 0 || isLookingUpCloud) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            {combinedOrders.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span>Your Recent Orders:</span>
                {combinedOrders.slice(0, 4).map((sample) => (
                  <button
                    key={sample.orderId}
                    type="button"
                    onClick={() => setSearchQuery(sample.orderId)}
                    className="font-mono-tabular text-violet-700 hover:underline cursor-pointer"
                  >
                    {sample.orderId}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}
            {isLookingUpCloud && (
              <span className="text-violet-600 font-semibold">
                Syncing Live Order Status...
              </span>
            )}
          </div>
        )}
      </motion.div>

      {/* Matching Orders List with Layout Transitions */}
      <LayoutGroup>
        <AnimatePresence mode="popLayout">
          {filteredOrders.length === 0 ? (
            <motion.div
              key="no-orders"
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="rounded-3xl bg-white border border-slate-200 p-12 text-center"
            >
              <p className="text-base font-bold text-slate-800">
                No orders found matching &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Check your Delivery Gmail, 11-digit mobile number, or Order ID and try again.
              </p>
            </motion.div>
          ) : (
            <motion.div layout className="space-y-6">
              {filteredOrders.map((order, idx) => {
                const stepIndex = STATUS_STEPS.indexOf(order.status);
                const whatsappFollowUpUrl = buildWhatsAppOrderUrl(
                  storeConfig.whatsappNumber,
                  storeConfig.brandName,
                  order.productName,
                  order.validity,
                  order.amountBdt,
                  {
                    orderId: order.orderId,
                    paymentMethod: order.paymentMethod,
                    trxId: order.trxId,
                    senderNumber: order.senderWalletNumber,
                    customerName: order.customerName,
                    customerEmail: order.customerEmail,
                  }
                );

                return (
                  <motion.div
                    layout
                    key={order.orderId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-2xs"
                  >
                    {/* Top Order Header */}
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-violet-50 border border-violet-100 p-2 flex items-center justify-center shrink-0">
                          <ProductIcon slug={order.productSlug} className="w-8 h-8" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono-tabular">
                            <span className="font-bold text-violet-700">{order.orderId}</span>
                            <span aria-hidden="true">·</span>
                            <span>{order.createdAt}</span>
                          </div>
                          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                            {order.productName}
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {order.validity} · Delivery to{' '}
                            <strong className="text-slate-700">{order.customerEmail}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="text-right font-mono-tabular">
                        <div className="text-xl font-extrabold text-slate-900">
                          ৳{order.amountBdt.toLocaleString()}
                        </div>
                        <div className="text-xs font-semibold uppercase text-slate-500 mt-0.5">
                          {order.paymentMethod} · TrxID: {order.trxId}
                        </div>
                      </div>
                    </div>

                    {/* 3-Step Visual Status Progress Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {STATUS_STEPS.map((stepLabel, sIdx) => {
                        const isCompleted = sIdx <= stepIndex;
                        const isCurrent = sIdx === stepIndex;

                        return (
                          <motion.div
                            layout
                            key={stepLabel}
                            className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-colors ${
                              isCompleted
                                ? stepLabel === 'Activated'
                                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                                  : 'bg-violet-50/70 border-violet-200 text-violet-950'
                                : 'bg-slate-50 border-slate-200/70 text-slate-400'
                            }`}
                          >
                            {stepLabel === 'Activated' && isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            ) : isCurrent ? (
                              <RefreshCw className="w-5 h-5 text-violet-600 shrink-0" />
                            ) : (
                              <Clock className="w-5 h-5 shrink-0" />
                            )}
                            <div>
                              <div className="text-[11px] font-semibold uppercase opacity-75">
                                Step 0{sIdx + 1}
                              </div>
                              <div className="text-xs sm:text-sm font-bold">{stepLabel}</div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Order Details & Activation Note */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block">Delivery Gmail &amp; Phone</span>
                        <span className="font-semibold text-slate-800 block mt-0.5">
                          {order.customerEmail}
                        </span>
                        <span className="font-mono-tabular text-slate-600 block">
                          {order.customerPhone}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Sender Wallet &amp; TrxID</span>
                        <span className="font-mono-tabular font-semibold text-slate-800 block mt-0.5">
                          {order.senderWalletNumber} ({order.paymentMethod.toUpperCase()})
                        </span>
                        <span className="font-mono-tabular font-bold text-violet-700 block">
                          TrxID: {order.trxId}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Activation Note</span>
                        <span className="text-slate-700 block mt-0.5 leading-relaxed">
                          {order.activationNote}
                        </span>
                      </div>
                    </div>

                    {/* Official Receipt Download & WhatsApp Support Follow Up */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => downloadOfficialOrderReceipt(order, storeConfig)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FF4D1C]" />
                        <span>Download Official Receipt ({order.orderId})</span>
                      </button>

                      <a
                        href={whatsappFollowUpUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Follow Up on WhatsApp</span>
                      </a>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
};
