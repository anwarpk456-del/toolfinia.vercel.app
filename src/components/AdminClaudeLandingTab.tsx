import React, { useState, useMemo } from 'react';
import {
  Copy,
  ExternalLink,
  Save,
  RotateCcw,
  MessageCircle,
  Trash2,
  ClipboardCheck,
  SlidersHorizontal,
  Sparkles,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { OrderRecord, OrderStatus, StoreConfig } from '../types';
import {
  ClaudeLandingConfig,
  DEFAULT_CLAUDE_LANDING_CONFIG,
  SavedClaudeCustomRequest,
  loadClaudeCustomRequests,
  loadClaudeLandingConfig,
  saveClaudeCustomRequests,
  saveClaudeLandingConfig,
} from '../data/claudeLandingData';

interface AdminClaudeLandingTabProps {
  orders: OrderRecord[];
  storeConfig: StoreConfig;
  onUpdateOrderStatus: (order: OrderRecord, status: OrderStatus) => void;
  onOpenClaudeLanding?: () => void;
  onShowToast: (msg: string) => void;
}

export const AdminClaudeLandingTab: React.FC<AdminClaudeLandingTabProps> = ({
  orders,
  storeConfig,
  onUpdateOrderStatus,
  onOpenClaudeLanding,
  onShowToast,
}) => {
  const [config, setConfig] = useState<ClaudeLandingConfig>(() => loadClaudeLandingConfig());
  const [customRequests, setCustomRequests] = useState<SavedClaudeCustomRequest[]>(() =>
    loadClaudeCustomRequests()
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined' && window.location.origin.includes('ais-dev-')
      ? window.location.origin.replace('ais-dev-', 'ais-pre-')
      : typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-pobe5erqwh767chyz6f64g-86135183385.asia-southeast1.run.app';

  const directClaudeUrl = `${origin}/claude`;
  const queryClaudeUrl = `${origin}/?page=claude`;

  const cleanAdminPhone = storeConfig.whatsappNumber.replace(/[^0-9]/g, '');

  const claudeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.orderId.startsWith('CLD-') ||
          o.productSlug === 'claude-api' ||
          o.productName.toLowerCase().includes('claude')
      ),
    [orders]
  );

  const claudeStats = useMemo(() => {
    const pending = claudeOrders.filter((o) => o.status === 'Pending Verification').length;
    const revenue = claudeOrders
      .filter((o) => o.status === 'Activated' || o.status === 'Processing')
      .reduce((sum, o) => sum + Number(o.amountBdt || 0), 0);
    return {
      total: claudeOrders.length,
      pending,
      revenue,
      inquiries: customRequests.length,
    };
  }, [claudeOrders, customRequests]);

  const handleCopy = (key: string, value: string, label: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    onShowToast(`${label} কপি করা হয়েছে!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    saveClaudeLandingConfig(config);
    onShowToast('Claude ল্যান্ডিং পেজের নতুন প্রাইসিং সেভ ও লাইভ হয়েছে!');
  };

  const handleResetPricing = () => {
    setConfig(DEFAULT_CLAUDE_LANDING_CONFIG);
    saveClaudeLandingConfig(DEFAULT_CLAUDE_LANDING_CONFIG);
    onShowToast('Claude প্রাইসিং ডিফল্ট (৳990 / ৳3,390 / API) এ রিসেট হয়েছে!');
  };

  const handleDeleteInquiry = (id: string) => {
    const next = customRequests.filter((r) => r.id !== id);
    setCustomRequests(next);
    saveClaudeCustomRequests(next);
    onShowToast('কাস্টমাইজেশন ইনকোয়ারি ডিলিট করা হয়েছে।');
  };

  const handleRefreshInquiries = () => {
    setCustomRequests(loadClaudeCustomRequests());
    onShowToast('নতুন কাস্টমাইজেশন ইনকোয়ারি রিফ্রেশ করা হয়েছে।');
  };

  const buildReplyWhatsAppUrl = (req: SavedClaudeCustomRequest) => {
    const phone = req.whatsapp.replace(/[^0-9]/g, '');
    const bdPhone = phone.startsWith('88') ? phone : phone.startsWith('0') ? `88${phone}` : phone;
    const msg = `হ্যালো ${req.name},\n${storeConfig.brandName} থেকে আপনার Claude কাস্টমাইজেশন রিকোয়েস্টটি দেখেছি:\n\n• কাজের উদ্দেশ্য: ${req.purpose}\n• ব্যবহারকারী: ${req.teamSize}\n• ব্যবহারের পরিমাণ: ${req.usage}\n• পছন্দের মেয়াদ: ${req.duration}\n\nআপনার কাজের জন্য আমাদের প্রস্তাবিত প্ল্যান ও প্রাইস: `;
    return `https://wa.me/${bdPhone || cleanAdminPhone}?text=${encodeURIComponent(msg)}`;
  };

  const buildOrderServeWhatsAppUrl = (order: OrderRecord) => {
    const phone = order.customerPhone.replace(/[^0-9]/g, '');
    const bdPhone = phone.startsWith('88') ? phone : phone.startsWith('0') ? `88${phone}` : phone;
    const msg = `হ্যালো ${order.customerName || 'Sir/Madam'},\n${storeConfig.brandName} থেকে আপনার Claude অর্ডার (${order.orderId} - ${order.productName}) ভেরিফাই করা হয়েছে! আপনার অ্যাক্সেস ডিটেইলস নিচে দেওয়া হলো:\n\n`;
    return `https://wa.me/${bdPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Direct Shareable Links */}
      <div className="rounded-3xl bg-[#111318] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF7A2F]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>STANDALONE CLAUDE LANDING PAGE MANAGER</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
            Claude আলাদা ল্যান্ডিং পেজ কন্ট্রোল প্যানেল
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            এখান থেকে আপনার আলাদা Claude ল্যান্ডিং পেজের লিংক শেয়ার করুন, <strong>৳990 (১ মাস) / ৳3,390 (৩ মাস) / API ($100 ও $500)</strong> প্রাইসিং আপডেট করুন, আলাদা অর্ডার ভেরিফাই করুন এবং কাস্টমাইজেশন ইনকোয়ারির উত্তর দিন।
          </p>
        </div>

        <div className="flex flex-col gap-2.5 min-w-[260px]">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15">
            <span className="font-mono-tabular text-xs text-amber-300 truncate max-w-[220px]">
              {directClaudeUrl}
            </span>
            <button
              type="button"
              onClick={() => handleCopy('direct', directClaudeUrl, 'Claude Direct Link')}
              className="px-2.5 py-1 rounded-lg bg-[#FF6B1A] hover:bg-[#ff7f38] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedKey === 'direct' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy('query', queryClaudeUrl, 'Claude Query Link')}
              className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'query' ? 'Copied!' : 'Copy /?page=claude'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenClaudeLanding) {
                  onOpenClaudeLanding();
                } else {
                  window.location.href = '/?page=claude';
                }
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-[#FF6B1A] hover:bg-[#ff7f38] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Landing Page</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
          <div className="text-xs font-semibold text-slate-500">Claude Orders</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-slate-950 mt-1">
            {claudeStats.total}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
          <div className="text-xs font-semibold text-slate-500">Pending TrxID</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-amber-600 mt-1">
            {claudeStats.pending}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
          <div className="text-xs font-semibold text-slate-500">Confirmed Revenue</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-emerald-700 mt-1">
            ৳{claudeStats.revenue.toLocaleString()}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90">
          <div className="text-xs font-semibold text-slate-500">Custom Plan Inquiries</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[#FF4D1C] mt-1">
            {claudeStats.inquiries}
          </div>
        </div>
      </div>

      {/* Main Grid: Pricing Editor (Left) + Custom Inquiries (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSavePricing}
          className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-950 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF4D1C]" />
                <span>Claude Landing Live Pricing Editor</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                এখানে প্রাইস পরিবর্তন করে Save করলে আলাদা Claude ল্যান্ডিং পেজে সাথে সাথে আপডেট হবে।
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetPricing}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Starter ১ মাস (৳)
              </label>
              <input
                type="number"
                value={config.starter1mPrice}
                onChange={(e) =>
                  setConfig({ ...config, starter1mPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Starter ১ মাস আগের প্রাইস (৳)
              </label>
              <input
                type="number"
                value={config.starter1mOriginalPrice}
                onChange={(e) =>
                  setConfig({ ...config, starter1mOriginalPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Pro ১ মাস (৳)
              </label>
              <input
                type="number"
                value={config.pro1mPrice}
                onChange={(e) =>
                  setConfig({ ...config, pro1mPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Pro ১ মাস আগের প্রাইস (৳)
              </label>
              <input
                type="number"
                value={config.pro1mOriginalPrice}
                onChange={(e) =>
                  setConfig({ ...config, pro1mOriginalPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Pro ৩ মাস (৳)
              </label>
              <input
                type="number"
                value={config.pro3mPrice}
                onChange={(e) =>
                  setConfig({ ...config, pro3mPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Pro ৩ মাস আগের প্রাইস (৳)
              </label>
              <input
                type="number"
                value={config.pro3mOriginalPrice}
                onChange={(e) =>
                  setConfig({ ...config, pro3mOriginalPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Max 5x (৳)
              </label>
              <input
                type="number"
                value={config.max5xPrice}
                onChange={(e) =>
                  setConfig({ ...config, max5xPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Max 20x (৳)
              </label>
              <input
                type="number"
                value={config.max20xPrice}
                onChange={(e) =>
                  setConfig({ ...config, max20xPrice: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Claude Main API $100 (৳)
              </label>
              <input
                type="number"
                value={config.api100Price}
                onChange={(e) =>
                  setConfig({ ...config, api100Price: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Claude Main API $500 (৳)
              </label>
              <input
                type="number"
                value={config.api500Price}
                onChange={(e) =>
                  setConfig({ ...config, api500Price: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono-tabular font-bold text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                ১ বছরের কাস্টম প্ল্যান মেসেজ
              </label>
              <input
                type="text"
                value={config.customYearNote}
                onChange={(e) => setConfig({ ...config, customYearNote: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-[#FF4D1C]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-6 rounded-full bg-[#FF4D1C] hover:bg-[#e03e10] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Claude Landing Pricing</span>
          </button>
        </form>

        {/* Right 6 Cols: Customization Questionnaire Inquiries */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                Customization Inquiries ({customRequests.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ক্লায়েন্টরা ল্যান্ডিং পেজের কাস্টমাইজ ফর্মে যে উত্তরগুলো জমা দিয়েছে।
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefreshInquiries}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Refresh
            </button>
          </div>

          {customRequests.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FAF9F6] border border-dashed border-slate-300 text-center text-xs sm:text-sm text-slate-500">
              এখনও কোনো নতুন কাস্টমাইজেশন ইনকোয়ারি জমা পড়েনি। কেউ ল্যান্ডিং পেজের প্রশ্নগুলো সাবমিট করলে এখানে দেখা যাবে।
            </div>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {customRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-slate-950">{req.name}</div>
                      <div className="font-mono-tabular text-slate-500">
                        {req.whatsapp} · {req.submittedAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteInquiry(req.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete Inquiry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700">
                    <div>
                      <span className="text-slate-400">উদ্দেশ্য:</span> {req.purpose}
                    </div>
                    <div>
                      <span className="text-slate-400">টিম:</span> {req.teamSize}
                    </div>
                    <div>
                      <span className="text-slate-400">ব্যবহার:</span> {req.usage}
                    </div>
                    <div>
                      <span className="text-slate-400">মেয়াদ:</span> {req.duration}
                    </div>
                  </div>
                  {req.extraNote && (
                    <div className="text-slate-600 bg-white rounded-lg p-2 border border-slate-200/80">
                      নোট: {req.extraNote}
                    </div>
                  )}

                  <a
                    href={buildReplyWhatsAppUrl(req)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1fc25b] text-slate-950 font-bold text-xs transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Recommend Plan on WhatsApp</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Claude Orders Table */}
      <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-lg font-extrabold text-slate-950 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#FF4D1C]" />
              <span>Claude Landing Orders ({claudeOrders.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              শুধুমাত্র Claude ল্যান্ডিং পেজ ও Claude API থেকে আসা অর্ডারগুলোর আলাদা তালিকা।
            </p>
          </div>
        </div>

        {claudeOrders.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#FAF9F6] border border-dashed border-slate-300 text-center text-xs sm:text-sm text-slate-500">
            এখনও Claude ল্যান্ডিং পেজ থেকে কোনো অর্ডার আসেনি।
          </div>
        ) : (
          <div className="space-y-3">
            {claudeOrders.map((order) => (
              <div
                key={order.orderId}
                className="p-4 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular font-extrabold text-slate-950">
                      {order.orderId}
                    </span>
                    <span className="font-bold text-[#FF4D1C]">{order.productName}</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      ৳{Number(order.amountBdt || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-slate-600">
                    {order.customerName || 'Client'} · {order.customerEmail} ·{' '}
                    <span className="font-mono-tabular">{order.customerPhone}</span>
                  </div>
                  <div className="font-mono-tabular text-slate-500">
                    {order.paymentMethod.toUpperCase()} TrxID: <strong>{order.trxId}</strong> ·{' '}
                    Sender: {order.senderWalletNumber} · {order.createdAt}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateOrderStatus(order, 'Processing')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                      order.status === 'Processing'
                        ? 'bg-amber-500 text-white'
                        : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>Processing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateOrderStatus(order, 'Activated')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                      order.status === 'Activated'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Activated</span>
                  </button>
                  <a
                    href={buildOrderServeWhatsAppUrl(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fc25b] text-slate-950 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
