import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Menu,
  MessageCircle,
  ShieldCheck,
  Star,
  UserCheck,
  X,
  Zap,
  Terminal,
  SlidersHorizontal,
  CreditCard,
  Clock,
  Lock,
} from 'lucide-react';
import { OrderRecord, StoreConfig } from '../types';
import {
  CLAUDE_ALL_OFFERS,
  CLAUDE_API_PACKAGES,
  CLAUDE_FAQS,
  CLAUDE_MAX_FEATURES,
  CLAUDE_MAX_TIERS,
  CLAUDE_POSTER_URL,
  CLAUDE_PRO_DURATIONS,
  CLAUDE_PRO_FEATURES,
  CLAUDE_REVIEWS,
  CLAUDE_STARTER_FEATURES,
  CUSTOM_DURATION_OPTIONS,
  CUSTOM_PURPOSE_OPTIONS,
  CUSTOM_TEAM_OPTIONS,
  CUSTOM_USAGE_OPTIONS,
  ClaudeSelectableOffer,
  loadClaudeLandingConfig,
  loadClaudeCustomRequests,
  saveClaudeCustomRequests,
} from '../data/claudeLandingData';
import { BkashBadge, NagadBadge } from './ProductIcon';
import { downloadOfficialOrderReceipt } from '../utils/receiptGenerator';

interface ClaudeLandingPageProps {
  storeConfig: StoreConfig;
  onCreateOrder: (order: OrderRecord) => void;
  onBackToMainStore: () => void;
}

interface ClientRegistrationData {
  clientId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  note: string;
}

interface SavedCustomRequest {
  purpose: string;
  teamSize: string;
  usage: string;
  duration: string;
  name: string;
  whatsapp: string;
  extraNote: string;
  submittedAt: string;
}

const REG_STORAGE_KEY = 'toolfinia_claude_client_reg_v1';
const CUSTOM_REQ_STORAGE_KEY = 'toolfinia_claude_custom_req_v1';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const NAV_LINKS = [
  { href: '#plans', label: 'Plans' },
  { href: '#api', label: 'API Tokens' },
  { href: '#customize', label: 'Customize' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#faq', label: 'FAQ' },
];

export const ClaudeLandingPage: React.FC<ClaudeLandingPageProps> = ({
  storeConfig,
  onCreateOrder,
  onBackToMainStore,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [liveConfig] = useState(() => loadClaudeLandingConfig());

  // Plan selectors
  const [proDurationId, setProDurationId] = useState<'1m' | '3m' | '12m'>('3m');
  const [maxTierId, setMaxTierId] = useState<'max-5x' | 'max-20x'>('max-5x');
  const [selectedOfferId, setSelectedOfferId] = useState<string>('pro-3m');

  // Customization Questionnaire State
  const [customPurpose, setCustomPurpose] = useState<string>(CUSTOM_PURPOSE_OPTIONS[0]);
  const [customTeam, setCustomTeam] = useState<string>(CUSTOM_TEAM_OPTIONS[0]);
  const [customUsage, setCustomUsage] = useState<string>(CUSTOM_USAGE_OPTIONS[1]);
  const [customDuration, setCustomDuration] = useState<string>(CUSTOM_DURATION_OPTIONS[2]);
  const [customName, setCustomName] = useState('');
  const [customWhatsapp, setCustomWhatsapp] = useState('');
  const [customExtraNote, setCustomExtraNote] = useState('');
  const [customFormError, setCustomFormError] = useState<string | null>(null);
  const [submittedCustomReq, setSubmittedCustomReq] = useState<SavedCustomRequest | null>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_REQ_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SavedCustomRequest) : null;
    } catch {
      return null;
    }
  });
  const [copiedCustomSummary, setCopiedCustomSummary] = useState(false);

  // FAQ State
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  // Client Registration & Payment Gateway State
  const [savedClient, setSavedClient] = useState<ClientRegistrationData | null>(() => {
    try {
      const saved = localStorage.getItem(REG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ClientRegistrationData) : null;
    } catch {
      return null;
    }
  });
  const [fullName, setFullName] = useState<string>(() => savedClient?.fullName || '');
  const [email, setEmail] = useState<string>(() => savedClient?.email || '');
  const [whatsapp, setWhatsapp] = useState<string>(() => savedClient?.whatsapp || '');
  const [clientNote, setClientNote] = useState<string>(() => savedClient?.note || '');
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [senderWallet, setSenderWallet] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const cleanAdminPhone = storeConfig.whatsappNumber.replace(/[^0-9]/g, '');

  const proDurations = useMemo(
    () =>
      CLAUDE_PRO_DURATIONS.map((d) => {
        if (d.id === '1m') {
          return {
            ...d,
            priceBdt: liveConfig.pro1mPrice,
            originalPriceBdt: liveConfig.pro1mOriginalPrice,
          };
        }
        if (d.id === '3m') {
          return {
            ...d,
            priceBdt: liveConfig.pro3mPrice,
            originalPriceBdt: liveConfig.pro3mOriginalPrice,
          };
        }
        return d;
      }),
    [liveConfig]
  );

  const maxTiers = useMemo(
    () =>
      CLAUDE_MAX_TIERS.map((t) =>
        t.id === 'max-5x'
          ? {
              ...t,
              priceBdt: liveConfig.max5xPrice,
              originalPriceBdt: liveConfig.max5xOriginalPrice,
            }
          : {
              ...t,
              priceBdt: liveConfig.max20xPrice,
              originalPriceBdt: liveConfig.max20xOriginalPrice,
            }
      ),
    [liveConfig]
  );

  const apiPackages = useMemo(
    () =>
      CLAUDE_API_PACKAGES.map((p) =>
        p.id === 'api-100'
          ? {
              ...p,
              priceBdt: liveConfig.api100Price,
              originalPriceBdt: liveConfig.api100OriginalPrice,
            }
          : {
              ...p,
              priceBdt: liveConfig.api500Price,
              originalPriceBdt: liveConfig.api500OriginalPrice,
            }
      ),
    [liveConfig]
  );

  const allOffers: ClaudeSelectableOffer[] = useMemo(
    () => [
      {
        ...CLAUDE_ALL_OFFERS[0],
        priceBdt: liveConfig.starter1mPrice,
        originalPriceBdt: liveConfig.starter1mOriginalPrice,
      },
      ...proDurations
        .filter((d) => !d.isCustomAdmin)
        .map((d) => ({
          id: `pro-${d.id}`,
          productName: `Claude Pro Plan (${d.label})`,
          planLabel: `Pro · ${d.label}`,
          validityLabel: d.validityLabel,
          priceBdt: d.priceBdt,
          originalPriceBdt: d.originalPriceBdt,
          category: 'Pro' as const,
        })),
      ...maxTiers,
      ...apiPackages.map((a) => ({
        id: a.id,
        productName: a.name,
        planLabel: a.creditLabel,
        validityLabel: a.validityLabel,
        priceBdt: a.priceBdt,
        originalPriceBdt: a.originalPriceBdt,
        category: 'API Token' as const,
      })),
    ],
    [liveConfig, proDurations, maxTiers, apiPackages]
  );

  const activeProDuration = useMemo(
    () => proDurations.find((d) => d.id === proDurationId) || proDurations[1],
    [proDurations, proDurationId]
  );

  const activeMaxTier = useMemo(
    () => maxTiers.find((t) => t.id === maxTierId) || maxTiers[0],
    [maxTiers, maxTierId]
  );

  const selectedOffer: ClaudeSelectableOffer = useMemo(
    () => allOffers.find((o) => o.id === selectedOfferId) || allOffers[2],
    [allOffers, selectedOfferId]
  );

  const activePayNumber =
    paymentMethod === 'bkash' ? storeConfig.bkashNumber : storeConfig.nagadNumber;

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectOfferAndCheckout = (offerId: string) => {
    setSelectedOfferId(offerId);
    setConfirmedOrder(null);
    setCheckoutError(null);
    scrollToSection('checkout');
  };

  const handleCopyPayNumber = () => {
    navigator.clipboard.writeText(activePayNumber);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 2000);
  };

  const buildCustomAdminWhatsAppMessage = (req: SavedCustomRequest) => {
    return `হ্যালো ${storeConfig.brandName} Admin,\nআমি Claude কাস্টমাইজড প্ল্যানের পরামর্শ চাই:\n\n• নাম: ${req.name}\n• WhatsApp: ${req.whatsapp}\n• কাজের উদ্দেশ্য: ${req.purpose}\n• টিম / ব্যবহারকারী: ${req.teamSize}\n• ব্যবহারের পরিমাণ: ${req.usage}\n• পছন্দের মেয়াদ: ${req.duration}${req.extraNote ? `\n• অতিরিক্ত তথ্য: ${req.extraNote}` : ''}\n\nআমার জন্য কোন প্ল্যানটি সবচেয়ে সাফিসিয়েন্ট হবে অনুগ্রহ করে জানাবেন।`;
  };

  const handleSubmitCustomization = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomFormError(null);
    if (!customName.trim()) {
      setCustomFormError('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (customWhatsapp.replace(/[^0-9]/g, '').length < 10) {
      setCustomFormError('সঠিক WhatsApp বা মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)।');
      return;
    }

    const req: SavedCustomRequest = {
      purpose: customPurpose,
      teamSize: customTeam,
      usage: customUsage,
      duration: customDuration,
      name: customName.trim(),
      whatsapp: customWhatsapp.trim(),
      extraNote: customExtraNote.trim(),
      submittedAt: new Date().toLocaleString('en-BD', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };

    setSubmittedCustomReq(req);
    if (!fullName) setFullName(req.name);
    if (!whatsapp) setWhatsapp(req.whatsapp);
    try {
      localStorage.setItem(CUSTOM_REQ_STORAGE_KEY, JSON.stringify(req));
      const existingList = loadClaudeCustomRequests();
      saveClaudeCustomRequests([
        { id: `req-${Date.now().toString().slice(-6)}`, ...req },
        ...existingList,
      ]);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleCopyCustomSummary = () => {
    if (!submittedCustomReq) return;
    navigator.clipboard.writeText(buildCustomAdminWhatsAppMessage(submittedCustomReq));
    setCopiedCustomSummary(true);
    setTimeout(() => setCopiedCustomSummary(false), 2000);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (!fullName.trim()) {
      setCheckoutError('রেজিস্ট্রেশনের জন্য আপনার পুরো নাম লিখুন।');
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setCheckoutError('সঠিক Gmail বা Email অ্যাড্রেস লিখুন (এখানেই অ্যাক্টিভেশন/API পাঠানো হবে)।');
      return;
    }
    if (whatsapp.replace(/[^0-9]/g, '').length < 10) {
      setCheckoutError('সঠিক WhatsApp নম্বর লিখুন।');
      return;
    }
    if (senderWallet.replace(/[^0-9]/g, '').length < 10) {
      setCheckoutError(
        `যে ${paymentMethod === 'bkash' ? 'বিকাশ' : 'নগদ'} নম্বর থেকে Send Money করেছেন সেটি লিখুন।`
      );
      return;
    }
    if (trxId.trim().length < 4) {
      setCheckoutError('পেমেন্টের সঠিক Transaction ID (TrxID) লিখুন।');
      return;
    }

    const clientProfile: ClientRegistrationData = {
      clientId: savedClient?.clientId || `CLD-USER-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: fullName.trim(),
      email: trimmedEmail,
      whatsapp: whatsapp.trim(),
      note: clientNote.trim(),
    };
    setSavedClient(clientProfile);
    try {
      localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(clientProfile));
    } catch {
      // Ignore storage errors
    }

    const orderId = `CLD-${Date.now().toString().slice(-6)}`;
    const newOrder: OrderRecord = {
      orderId,
      productId: 'prod-7',
      productSlug: 'claude-api',
      productName: selectedOffer.productName.slice(0, 160),
      validity: selectedOffer.validityLabel.slice(0, 100),
      amountBdt: selectedOffer.priceBdt,
      paymentMethod,
      customerName: clientProfile.fullName.slice(0, 100),
      customerEmail: clientProfile.email.slice(0, 120),
      customerPhone: clientProfile.whatsapp.slice(0, 24),
      customerNote: [
        `Client ID: ${clientProfile.clientId}`,
        `Plan: ${selectedOffer.planLabel}`,
        clientProfile.note,
      ]
        .filter(Boolean)
        .join(' | ')
        .slice(0, 300),
      senderWalletNumber: senderWallet.trim().slice(0, 24),
      trxId: trxId.trim().toUpperCase().slice(0, 40),
      status: 'Pending Verification',
      createdAt: new Date().toLocaleString('en-BD', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      activationNote:
        'Claude ল্যান্ডিং পেজ থেকে রেজিস্ট্রেশন ও পেমেন্ট জমা হয়েছে। TrxID যাচাই করে ৫–১৫ মিনিটের মধ্যে অ্যাক্টিভেশন পাঠানো হবে।',
    };

    onCreateOrder(newOrder);
    setConfirmedOrder(newOrder);
    setTrxId('');
    scrollToSection('checkout');
  };

  const buildOrderWhatsAppUrl = (order: OrderRecord) => {
    const methodLabel = order.paymentMethod === 'bkash' ? 'bKash' : 'Nagad';
    const text = `হ্যালো ${storeConfig.brandName} Admin,\nআমি Claude ল্যান্ডিং পেজ থেকে নতুন অর্ডার সাবমিট করেছি:\n\n• Order ID: ${order.orderId}\n• প্যাকেজ: ${order.productName}\n• মেয়াদ/ভ্যালু: ${order.validity}\n• পরিমাণ: ৳${order.amountBdt.toLocaleString()}\n• পেমেন্ট মাধ্যম: ${methodLabel} (TrxID: ${order.trxId})\n• Sender Number: ${order.senderWalletNumber}\n• নাম: ${order.customerName || 'N/A'}\n• Gmail: ${order.customerEmail}\n• WhatsApp: ${order.customerPhone}\n\nঅনুগ্রহ করে দ্রুত ভেরিফাই করে অ্যাক্টিভেট করে দিন।`;
    return `https://wa.me/${cleanAdminPhone}?text=${encodeURIComponent(text)}`;
  };

  const ratingBars = [
    { stars: 5, pct: 91 },
    { stars: 4, pct: 7 },
    { stars: 3, pct: 2 },
    { stars: 2, pct: 0 },
    { stars: 1, pct: 0 },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090A0E] text-zinc-100 antialiased selection:bg-[#FF6B1A] selection:text-white overflow-x-clip">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-[#090A0E]/88 backdrop-blur-md border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single text element wordmark */}
            <a
              href="#top"
              className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
            >
              Claude <span className="text-[#FF7A2F]">Studio</span>
            </a>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.href.slice(1));
                  }}
                  className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection('checkout')}
                className="px-4 py-2 rounded-lg bg-[#FF6B1A] hover:bg-[#ff7f38] text-white text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Started
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle Menu"
                className="md:hidden p-2 rounded-lg text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                className="md:hidden bg-[#101218] border-t border-white/10 px-4 py-4 space-y-2"
              >
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.href.slice(1));
                    }}
                    className="block py-2 text-sm font-medium text-zinc-200 hover:text-[#FF7A2F] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="top">
          {/* HERO SECTION */}
          <section className="relative py-14 sm:py-20 lg:py-24 border-b border-white/10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="absolute -top-32 right-1/4 w-[520px] h-[520px] rounded-full bg-[#FF6B1A]/12 blur-[120px]" />
              <div className="absolute bottom-0 left-0 w-[380px] h-[380px] rounded-full bg-amber-500/8 blur-[110px]" />
            </div>

            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="lg:col-span-7 flex flex-col justify-center space-y-6"
              >
                <div className="text-xs sm:text-sm font-medium text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[#FF8A45] font-semibold">Official Claude Plans</span>
                  <span aria-hidden="true">·</span>
                  <span>Main API Credits</span>
                  <span aria-hidden="true">·</span>
                  <span>Served by {storeConfig.brandName}</span>
                </div>

                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
                >
                  কোডিং, রাইটিং ও অটোমেশনের জন্য{' '}
                  <span className="text-[#FF7A2F]">Claude Pro, Max ও API</span>
                </h1>

                <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-[60ch]">
                  শুরু মাত্র <strong className="text-white font-mono-tabular">৳990</strong> থেকে — ১ মাস <strong className="text-white font-mono-tabular">৳990</strong>, ৩ মাস <strong className="text-white font-mono-tabular">৳3,390</strong>, এবং ১ বছরের কাস্টম প্ল্যানের জন্য সরাসরি অ্যাডমিনের সাথে যোগাযোগ করুন। সাথে রয়েছে $100 ও $500 Claude Main API ক্রেডিট।
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('plans')}
                    className="px-7 py-3.5 rounded-xl bg-[#FF6B1A] hover:bg-[#ff7f38] text-white font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <span>Choose Your Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('customize')}
                    className="px-6 py-3.5 rounded-xl border border-white/15 hover:border-white/30 bg-white/5 hover:bg-white/10 text-zinc-100 font-semibold text-sm inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-[#FF8A45]" />
                    <span>1-Year Custom Plan</span>
                  </button>
                </div>

                <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-5 text-xs sm:text-sm">
                  <div>
                    <div className="font-mono-tabular font-bold text-lg text-white">4.9 / 5.0</div>
                    <div className="text-zinc-400">Verified Buyer Rating</div>
                  </div>
                  <div>
                    <div className="font-mono-tabular font-bold text-lg text-white">340+</div>
                    <div className="text-zinc-400">Claude Activations</div>
                  </div>
                  <div>
                    <div className="font-mono-tabular font-bold text-lg text-white">5–15 Min</div>
                    <div className="text-zinc-400">Typical Delivery</div>
                  </div>
                  <div>
                    <div className="font-mono-tabular font-bold text-lg text-white">
                      ৳{liveConfig.starter1mPrice.toLocaleString()}
                    </div>
                    <div className="text-zinc-400">Starting 1 Month</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="lg:col-span-5 flex items-stretch"
              >
                <div className="w-full rounded-2xl border border-white/12 bg-[#12141B] p-3 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                  {!posterError ? (
                    <img
                      src={CLAUDE_POSTER_URL}
                      alt="Claude Pro Official Offer Poster — ৳3,390"
                      referrerPolicy="no-referrer"
                      onError={() => setPosterError(true)}
                      className="w-full h-full object-cover rounded-xl aspect-square lg:aspect-auto"
                    />
                  ) : (
                    <div className="w-full aspect-square rounded-xl bg-gradient-to-br from-[#23140A] via-[#14110F] to-[#0B0C10] flex flex-col items-center justify-center p-8 text-center">
                      <Zap className="w-12 h-12 text-[#FF7A2F] mb-3" />
                      <div className="font-display text-2xl font-extrabold text-white">
                        Claude Pro
                      </div>
                      <div className="font-mono-tabular text-3xl font-bold text-[#FF8A45] mt-2">
                        ৳3,390
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">1 Year Guarantee</div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </section>

          {/* PRICING PLANS: STARTER / PRO / MAX */}
          <section id="plans" className="py-16 sm:py-24 border-b border-white/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="max-w-2xl space-y-3"
              >
                <div className="text-xs sm:text-sm font-semibold text-[#FF8A45]">
                  01. Official Subscription Plans
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  আপনার কাজের গতি অনুযায়ী Claude প্ল্যান বেছে নিন
                </h2>
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                  শুরু মাত্র ৳৯৯০ থেকে: ১ মাসের প্ল্যান ৳৯৯০, ৩ মাসের প্ল্যান ৳৩,৩৯০ এবং ১ বছরের প্ল্যান কাস্টমাইজ করতে সরাসরি অ্যাডমিনের সাথে যোগাযোগ করুন।
                </p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {/* CARD 1: STARTER (1 MONTH) */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                  className="rounded-2xl bg-[#12141B] border border-white/10 p-7 flex flex-col justify-between space-y-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <div className="text-xs text-zinc-400 font-medium">
                        Starter · ১ মাস (1 Month)
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        Claude Starter
                      </h3>
                      <p className="text-sm text-zinc-400">
                        নতুন ব্যবহারকারী, স্টুডেন্ট ও হালকা দৈনন্দিন কাজের জন্য আদর্শ।
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono-tabular text-4xl font-bold text-white">
                          ৳{liveConfig.starter1mPrice.toLocaleString()}
                        </span>
                        <span className="font-mono-tabular text-sm text-zinc-500 line-through">
                          ৳{liveConfig.starter1mOriginalPrice.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">
                        ১ মাসের প্ল্যান · শুরু মাত্র ৳{liveConfig.starter1mPrice.toLocaleString()} থেকে
                      </div>
                    </div>

                    <ul className="space-y-3 pt-2 text-sm text-zinc-300">
                      {CLAUDE_STARTER_FEATURES.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#FF8A45] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectOfferAndCheckout('starter-1m')}
                    className="w-full py-3 px-5 rounded-xl border border-white/20 hover:border-[#FF6B1A] hover:bg-[#FF6B1A]/10 text-white font-semibold text-sm transition-colors duration-150 cursor-pointer"
                  >
                    Select ১ মাস (৳{liveConfig.starter1mPrice.toLocaleString()})
                  </button>
                </motion.article>

                {/* CARD 2: PRO (DEFAULT 3 MONTHS + 1M/2M/3M/12M SWITCHER) */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT_EXPO }}
                  className="rounded-2xl bg-[#161922] border border-[#FF6B1A]/70 p-7 flex flex-col justify-between space-y-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <div className="text-xs text-[#FF8A45] font-semibold">
                        Most Popular · মূল অফার
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        Claude Pro
                      </h3>
                      <p className="text-sm text-zinc-300">
                        ডেভেলপার, ফ্রিল্যান্সার, ডিজাইনার ও বিজনেস অটোমেশনের জন্য ফুল পাওয়ার।
                      </p>
                    </div>

                    {/* Interactive Duration Switcher */}
                    <div className="space-y-2">
                      <div className="text-xs text-zinc-400">মেয়াদ নির্বাচন করুন:</div>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0D0F14] border border-white/10">
                        {proDurations.map((dur) => {
                          const isActive = proDurationId === dur.id;
                          return (
                            <button
                              key={dur.id}
                              type="button"
                              onClick={() => setProDurationId(dur.id)}
                              className={`relative py-2 px-1 rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                                isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="claude-pro-dur-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-lg bg-[#FF6B1A]"
                                />
                              )}
                              <span className="relative z-10">{dur.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10">
                      {activeProDuration.isCustomAdmin ? (
                        <div className="space-y-1">
                          <div className="font-display text-2xl sm:text-3xl font-bold text-[#FF8A45]">
                            Custom Quote
                          </div>
                          <div className="text-xs text-zinc-300 leading-relaxed">
                            {liveConfig.customYearNote}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-baseline gap-3">
                            <span className="font-mono-tabular text-4xl font-bold text-white">
                              ৳{activeProDuration.priceBdt.toLocaleString()}
                            </span>
                            <span className="font-mono-tabular text-sm text-zinc-500 line-through">
                              ৳{activeProDuration.originalPriceBdt.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-400 mt-1">
                            {activeProDuration.validityLabel}
                          </div>
                        </>
                      )}
                    </div>

                    <ul className="space-y-3 pt-1 text-sm text-zinc-200">
                      {CLAUDE_PRO_FEATURES.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#FF8A45] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    {activeProDuration.isCustomAdmin ? (
                      <a
                        href={`https://wa.me/${cleanAdminPhone}?text=${encodeURIComponent(
                          `হ্যালো ${storeConfig.brandName} Admin,\nআমি Claude Pro-এর ১ বছরের (1 Year) প্ল্যান কাস্টমাইজ করে নিতে চাই। অনুগ্রহ করে বিস্তারিত ও প্রাইস জানাবেন।`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1fc25b] text-zinc-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>১ বছরের প্ল্যান · Contact Admin</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectOfferAndCheckout(`pro-${activeProDuration.id}`)}
                        className="w-full py-3.5 px-5 rounded-xl bg-[#FF6B1A] hover:bg-[#ff7f38] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
                      >
                        <span>
                          Select {activeProDuration.label} (৳
                          {activeProDuration.priceBdt.toLocaleString()})
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setCustomDuration('১ বছর (কাস্টমাইজ করতে চাই)');
                        scrollToSection('customize');
                      }}
                      className="w-full text-center text-xs text-zinc-300 hover:text-[#FF8A45] transition-colors cursor-pointer"
                    >
                      ১ বছরের প্ল্যান কাস্টমাইজ করতে অ্যাডমিনের সাথে যোগাযোগ করুন →
                    </button>
                  </div>
                </motion.article>

                {/* CARD 3: MAX (5x / 20x) */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT_EXPO }}
                  className="rounded-2xl bg-[#12141B] border border-white/10 p-7 flex flex-col justify-between space-y-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <div className="text-xs text-zinc-400 font-medium">
                        Max Power User · Agency Grade
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        Claude Max
                      </h3>
                      <p className="text-sm text-zinc-400">
                        বড় প্রজেক্ট, এজেন্সি ও ভারী কোডিং টিমের জন্য সর্বোচ্চ ক্যাপাসিটি।
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-zinc-400">ক্যাপাসিটি নির্বাচন করুন:</div>
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0D0F14] border border-white/10">
                        {maxTiers.map((tier) => {
                          const isActive = maxTierId === tier.id;
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => setMaxTierId(tier.id as 'max-5x' | 'max-20x')}
                              className={`relative py-2 px-2 rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                                isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="claude-max-tier-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-lg bg-white/15"
                                />
                              )}
                              <span className="relative z-10">
                                {tier.id === 'max-5x' ? 'Max 5x' : 'Max 20x'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono-tabular text-4xl font-bold text-white">
                          ৳{activeMaxTier.priceBdt.toLocaleString()}
                        </span>
                        <span className="font-mono-tabular text-sm text-zinc-500 line-through">
                          ৳{activeMaxTier.originalPriceBdt.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">
                        {activeMaxTier.validityLabel} · প্রায়োরিটি সাপোর্ট
                      </div>
                    </div>

                    <ul className="space-y-3 pt-1 text-sm text-zinc-300">
                      {CLAUDE_MAX_FEATURES.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#FF8A45] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectOfferAndCheckout(activeMaxTier.id)}
                    className="w-full py-3 px-5 rounded-xl border border-white/20 hover:border-[#FF6B1A] hover:bg-[#FF6B1A]/10 text-white font-semibold text-sm transition-colors duration-150 cursor-pointer"
                  >
                    Select {activeMaxTier.id === 'max-5x' ? 'Max 5x' : 'Max 20x'}
                  </button>
                </motion.article>
              </div>
            </div>
          </section>

          {/* DEDICATED CLAUDE MAIN API TOKEN SECTION ($100 = ৳990, $500 = ৳1,490) */}
          <section id="api" className="py-16 sm:py-24 bg-[#0D0F14] border-b border-white/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
              >
                <div className="max-w-2xl space-y-3">
                  <div className="text-xs sm:text-sm font-semibold text-[#FF8A45] flex items-center gap-2">
                    <Terminal className="w-4 h-4" />
                    <span>02. Claude Main API Tokens</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    শুধুমাত্র Claude Main API ক্রেডিট প্যাক
                  </h2>
                  <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                    Cursor, Cline, Claude Code, n8n, Make কিংবা নিজের অ্যাপে সরাসরি ব্যবহার করুন—আপনার পছন্দের API ক্রেডিটে ক্লিক করেই অর্ডার কনফার্ম করুন।
                  </p>
                </div>
                <div className="text-xs sm:text-sm text-zinc-400 font-mono-tabular whitespace-nowrap">
                  $100 API = ৳{liveConfig.api100Price.toLocaleString()} · $500 API = ৳
                  {liveConfig.api500Price.toLocaleString()}
                </div>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {apiPackages.map((pkg, idx) => {
                  const isSelected = selectedOfferId === pkg.id;
                  return (
                    <motion.div
                      key={pkg.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.4, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
                      onClick={() => handleSelectOfferAndCheckout(pkg.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectOfferAndCheckout(pkg.id);
                        }
                      }}
                      className={`group rounded-2xl p-7 sm:p-8 flex flex-col justify-between space-y-6 cursor-pointer transition-all duration-200 hover:-translate-y-1 border ${
                        pkg.recommended || isSelected
                          ? 'bg-[#151821] border-[#FF6B1A]/75'
                          : 'bg-[#12141B] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="space-y-5">
                        <div className="flex items-center justify-between gap-4 text-xs">
                          <span className="font-mono-tabular font-semibold text-[#FF8A45]">
                            {pkg.creditLabel}
                          </span>
                          <span className="text-zinc-400">
                            {isSelected ? 'Selected' : pkg.recommended ? 'Best Value' : 'Instant Key'}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                            {pkg.name}
                          </h3>
                          <p className="text-sm text-zinc-400 leading-relaxed">
                            {pkg.subtitle}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-baseline gap-3">
                          <span className="font-mono-tabular text-4xl sm:text-5xl font-bold text-white">
                            ৳{pkg.priceBdt.toLocaleString()}
                          </span>
                          <span className="font-mono-tabular text-sm text-zinc-500 line-through">
                            ৳{pkg.originalPriceBdt.toLocaleString()}
                          </span>
                        </div>

                        <ul className="space-y-2.5 text-sm text-zinc-300">
                          {pkg.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2.5">
                              <Check className="w-4 h-4 text-[#FF8A45] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-2">
                        <div
                          className={`w-full py-3.5 px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors duration-150 ${
                            pkg.recommended || isSelected
                              ? 'bg-[#FF6B1A] group-hover:bg-[#ff7f38] text-white'
                              : 'bg-white/10 group-hover:bg-[#FF6B1A] text-white'
                          }`}
                        >
                          <span>
                            Order {pkg.creditLabel} (৳{pkg.priceBdt.toLocaleString()})
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CUSTOMIZE YOUR PLAN QUESTIONNAIRE */}
          <section id="customize" className="py-16 sm:py-24 border-b border-white/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-5 space-y-5"
                >
                  <div className="text-xs sm:text-sm font-semibold text-[#FF8A45]">
                    03. Smart Plan Customization
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    আপনার প্রয়োজন ও টিম সাইজ অনুযায়ী কাস্টম অফার নিন
                  </h2>
                  <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                    কোন প্ল্যানটা আপনার জন্য সবচেয়ে সাফিসিয়েন্ট বুঝতে পারছেন না? নিচের প্রশ্নগুলোর উত্তর দিন—অ্যাডমিন আপনার প্রয়োজন যাচাই করে সরাসরি আপনাকে সবচেয়ে উপযুক্ত প্ল্যান ও কাস্টম প্রাইস জানিয়ে দেবেন।
                  </p>

                  <div className="space-y-3 pt-4 border-t border-white/10 text-sm text-zinc-300">
                    <div className="flex items-start gap-3">
                      <UserCheck className="w-4 h-4 text-[#FF8A45] shrink-0 mt-1" />
                      <span>পার্সোনাল, ২–৩ জন, বা এজেন্সি টিমের জন্য আলাদা পরামর্শ</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-[#FF8A45] shrink-0 mt-1" />
                      <span>পার মান্থ (Monthly) কাস্টম বিলিং বা API + Pro কম্বো সুবিধা</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MessageCircle className="w-4 h-4 text-[#FF8A45] shrink-0 mt-1" />
                      <span>সরাসরি অ্যাডমিনের সাথে হোয়াটসঅ্যাপে দ্রুত কনফার্মেশন</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-7 rounded-2xl bg-[#12141B] border border-white/10 p-6 sm:p-8"
                >
                  {submittedCustomReq ? (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-emerald-400">
                          Custom Request Submitted · {submittedCustomReq.submittedAt}
                        </div>
                        <h3 className="font-display text-2xl font-bold text-white">
                          ধন্যবাদ, {submittedCustomReq.name}! আপনার উত্তরগুলো পাওয়া গেছে
                        </h3>
                        <p className="text-sm text-zinc-300 leading-relaxed">
                          অ্যাডমিন আপনার প্রয়োজন ও ব্যবহারকারী সংখ্যা পর্যালোচনা করে <strong>কোন প্ল্যানটি আপনার জন্য সবচেয়ে সাফিসিয়েন্ট</strong> তা সরাসরি আপনাকে হোয়াটসঅ্যাপে জানিয়ে দেবেন। দ্রুত রেসপন্স পেতে নিচের বাটনে ক্লিক করে উত্তরগুলো অ্যাডমিনের হোয়াটসঅ্যাপে পাঠিয়ে দিন।
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#0B0C10] border border-white/10 p-4 space-y-2 text-xs sm:text-sm text-zinc-300">
                        <div>
                          <span className="text-zinc-500">কাজের উদ্দেশ্য:</span>{' '}
                          <span className="text-white font-medium">{submittedCustomReq.purpose}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">ব্যবহারকারী সংখ্যা:</span>{' '}
                          <span className="text-white font-medium">{submittedCustomReq.teamSize}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">ব্যবহারের পরিমাণ:</span>{' '}
                          <span className="text-white font-medium">{submittedCustomReq.usage}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">পছন্দের মেয়াদ:</span>{' '}
                          <span className="text-white font-medium">{submittedCustomReq.duration}</span>
                        </div>
                        {submittedCustomReq.extraNote && (
                          <div>
                            <span className="text-zinc-500">অতিরিক্ত নোট:</span>{' '}
                            <span className="text-white font-medium">
                              {submittedCustomReq.extraNote}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <a
                          href={`https://wa.me/${cleanAdminPhone}?text=${encodeURIComponent(
                            buildCustomAdminWhatsAppMessage(submittedCustomReq)
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[220px] py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1fc25b] text-zinc-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Send Answers to Admin on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyCustomSummary}
                          className="py-3.5 px-4 rounded-xl border border-white/15 hover:bg-white/10 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                          <span>{copiedCustomSummary ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSubmittedCustomReq(null)}
                        className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer"
                      >
                        উত্তর পরিবর্তন করে আবার সাবমিট করুন
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitCustomization} className="space-y-6">
                      {customFormError && (
                        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs sm:text-sm text-rose-200 font-medium">
                          {customFormError}
                        </div>
                      )}

                      <div className="space-y-2.5">
                        <label className="block text-sm font-semibold text-white">
                          ১. আপনি মূলত কোন কাজের জন্য Claude ব্যবহার করবেন?
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {CUSTOM_PURPOSE_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setCustomPurpose(opt)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors duration-150 cursor-pointer ${
                                customPurpose === opt
                                  ? 'bg-[#FF6B1A]/15 border-[#FF6B1A] text-white font-semibold'
                                  : 'bg-[#0D0F14] border-white/10 text-zinc-300 hover:border-white/25'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <label className="block text-sm font-semibold text-white">
                          ২. মোট কতজন মিলে এটি ব্যবহার করবেন?
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {CUSTOM_TEAM_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setCustomTeam(opt)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors duration-150 cursor-pointer ${
                                customTeam === opt
                                  ? 'bg-[#FF6B1A]/15 border-[#FF6B1A] text-white font-semibold'
                                  : 'bg-[#0D0F14] border-white/10 text-zinc-300 hover:border-white/25'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-white">
                            ৩. ব্যবহারের পরিমাণ কেমন?
                          </label>
                          <select
                            value={customUsage}
                            onChange={(e) => setCustomUsage(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0F14] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF6B1A]"
                          >
                            {CUSTOM_USAGE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt} className="bg-[#0D0F14]">
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-white">
                            ৪. পছন্দের মেয়াদ
                          </label>
                          <select
                            value={customDuration}
                            onChange={(e) => setCustomDuration(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0F14] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF6B1A]"
                          >
                            {CUSTOM_DURATION_OPTIONS.map((opt) => (
                              <option key={opt} value={opt} className="bg-[#0D0F14]">
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-zinc-300">
                            আপনার নাম *
                          </label>
                          <input
                            type="text"
                            value={customName}
                            onChange={(e) => setCustomName(e.target.value)}
                            placeholder="যেমন: Tanvir Ahmed"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0F14] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-zinc-300">
                            WhatsApp নম্বর *
                          </label>
                          <input
                            type="tel"
                            value={customWhatsapp}
                            onChange={(e) => setCustomWhatsapp(e.target.value)}
                            placeholder="01XXXXXXXXX"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0F14] border border-white/15 text-sm font-mono-tabular text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-300">
                          অতিরিক্ত কোনো চাহিদা বা বাজেট (ঐচ্ছিক)
                        </label>
                        <textarea
                          rows={2}
                          value={customExtraNote}
                          onChange={(e) => setCustomExtraNote(e.target.value)}
                          placeholder="যেমন: আমার Cursor + Claude Pro দুটোই একসাথে লাগবে..."
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D0F14] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-6 rounded-xl bg-[#FF6B1A] hover:bg-[#ff7f38] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
                      >
                        <span>Submit Answers for Admin Recommendation</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </motion.div>
              </div>
            </div>
          </section>

          {/* VERIFIED REVIEWS & RATINGS */}
          <section id="reviews" className="py-16 sm:py-24 bg-[#0D0F14] border-b border-white/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <div className="text-xs sm:text-sm font-semibold text-[#FF8A45]">
                    04. Verified Buyer Reviews &amp; Ratings
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    যারা ইতিমধ্যেই আমাদের থেকে Claude নিয়ে কাজ করছেন
                  </h2>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-[#12141B] border border-white/10 p-5 flex items-center gap-6">
                  <div className="shrink-0">
                    <div className="font-mono-tabular text-4xl font-bold text-white">4.9</div>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">340+ Reviews</div>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {ratingBars.map((row) => (
                      <div key={row.stars} className="flex items-center gap-2 text-xs">
                        <span className="font-mono-tabular text-zinc-400 w-3">
                          {row.stars}
                        </span>
                        <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular text-zinc-400 w-8 text-right">
                          {row.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CLAUDE_REVIEWS.map((rev, idx) => (
                  <motion.article
                    key={rev.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.35, delay: (idx % 3) * 0.06, ease: EASE_OUT_EXPO }}
                    className="rounded-2xl bg-[#12141B] border border-white/10 p-6 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-zinc-500">{rev.date}</span>
                      </div>
                      <p className="text-sm text-zinc-200 leading-relaxed">
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                      <div className="text-xs text-[#FF8A45] font-medium">
                        Outcome: {rev.outcome}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white/10 text-zinc-100 font-semibold text-xs flex items-center justify-center shrink-0">
                        {rev.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">
                          {rev.name}
                        </div>
                        <div className="text-xs text-zinc-400 truncate">
                          {rev.role} · {rev.city} · {rev.plan}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ SECTION */}
          <section id="faq" className="py-16 sm:py-24 border-b border-white/10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
              <div className="space-y-3">
                <div className="text-xs sm:text-sm font-semibold text-[#FF8A45]">
                  05. Frequently Asked Questions
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  সাধারণ প্রশ্ন ও উত্তর
                </h2>
              </div>

              <div className="divide-y divide-white/10 border-t border-b border-white/10">
                {CLAUDE_FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="py-1">
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-sm sm:text-base font-semibold text-white group-hover:text-[#FF8A45] transition-colors">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#FF8A45]' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                            className="overflow-hidden"
                          >
                            <p className="pb-5 text-sm text-zinc-400 leading-relaxed max-w-[70ch]">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CLIENT REGISTRATION & PAYMENT GATEWAY CHECKOUT */}
          <section id="checkout" className="py-16 sm:py-24 bg-[#0D0F14]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
              <div className="max-w-2xl space-y-3">
                <div className="text-xs sm:text-sm font-semibold text-[#FF8A45] flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  <span>06. Client Registration &amp; Payment Gateway</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  রেজিস্ট্রেশন ও পেমেন্ট সম্পন্ন করুন
                </h2>
                <p className="text-sm sm:text-base text-zinc-400">
                  প্ল্যান বা API সিলেক্ট করুন, আপনার তথ্য দিয়ে রেজিস্ট্রেশন করুন এবং বিকাশ বা নগদে Send Money করে TrxID সাবমিট করলেই ৫–১৫ মিনিটে ডেলিভারি পাবেন।
                </p>
              </div>

              {confirmedOrder ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                  className="max-w-2xl rounded-2xl bg-[#12141B] border border-emerald-500/40 p-7 sm:p-9 space-y-6"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Registration &amp; Order Confirmed · Pending Verification</span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                      ধন্যবাদ! আপনার অর্ডার সফলভাবে জমা হয়েছে
                    </h3>
                    <p className="text-sm text-zinc-300">
                      Order ID:{' '}
                      <strong className="font-mono-tabular text-white">
                        {confirmedOrder.orderId}
                      </strong>{' '}
                      · TrxID:{' '}
                      <strong className="font-mono-tabular text-amber-300">
                        {confirmedOrder.trxId}
                      </strong>
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#0B0C10] border border-white/10 p-5 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-400">Selected Package</span>
                      <span className="text-white font-semibold text-right">
                        {confirmedOrder.productName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-400">Total Amount</span>
                      <span className="font-mono-tabular text-[#FF8A45] font-bold">
                        ৳{confirmedOrder.amountBdt.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-400">Delivery Email</span>
                      <span className="font-mono-tabular text-white">
                        {confirmedOrder.customerEmail}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-zinc-400">WhatsApp</span>
                      <span className="font-mono-tabular text-white">
                        {confirmedOrder.customerPhone}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildOrderWhatsAppUrl(confirmedOrder)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[220px] py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1fc25b] text-zinc-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Confirm on WhatsApp (Fast Track)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadOfficialOrderReceipt(confirmedOrder, storeConfig)}
                      className="py-3.5 px-5 rounded-xl border border-white/20 hover:bg-white/10 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Receipt</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmedOrder(null)}
                    className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    আরেকটি প্ল্যান বা API অর্ডার করুন
                  </button>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmitOrder}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                >
                  {/* Left 6 Cols: Package Selector + Client Registration */}
                  <div className="lg:col-span-6 rounded-2xl bg-[#12141B] border border-white/10 p-6 sm:p-8 space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-white">
                          ১. প্ল্যান ও ক্লায়েন্ট রেজিস্ট্রেশন
                        </h3>
                        {savedClient && (
                          <span className="text-xs font-mono-tabular text-emerald-400">
                            {savedClient.clientId}
                          </span>
                        )}
                      </div>
                      <label className="block text-xs text-zinc-400 pt-1">
                        নির্বাচিত প্যাকেজ (প্রয়োজনে পরিবর্তন করুন)
                      </label>
                      <select
                        value={selectedOfferId}
                        onChange={(e) => setSelectedOfferId(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-[#0B0C10] border border-[#FF6B1A]/60 text-sm font-semibold text-white focus:outline-none focus:border-[#FF6B1A]"
                      >
                        {allOffers.map((offer) => (
                          <option key={offer.id} value={offer.id} className="bg-[#0B0C10]">
                            {offer.category} — {offer.productName} · ৳
                            {offer.priceBdt.toLocaleString()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="block text-xs font-semibold text-zinc-300">
                          পুরো নাম (Full Name) *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="আপনার নাম লিখুন"
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0C10] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-300">
                          Gmail Address (Delivery) *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@gmail.com"
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0C10] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-300">
                          WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0C10] border border-white/15 text-sm font-mono-tabular text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="block text-xs font-semibold text-zinc-300">
                          ব্যবহারের নোট বা রেফারেন্স (ঐচ্ছিক)
                        </label>
                        <input
                          type="text"
                          value={clientNote}
                          onChange={(e) => setClientNote(e.target.value)}
                          placeholder="যেমন: পার্সোনাল জিমেইলে অ্যাক্টিভেশন বা API সেটআপ গাইড চাই"
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0C10] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right 6 Cols: Payment Gateway */}
                  <div className="lg:col-span-6 rounded-2xl bg-[#12141B] border border-white/10 p-6 sm:p-8 space-y-6">
                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                      <div>
                        <h3 className="font-display text-xl font-bold text-white">
                          ২. পেমেন্ট গেটওয়ে (bKash / Nagad)
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1">
                          Send Money করে Transaction ID জমা দিন
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono-tabular text-2xl font-bold text-[#FF8A45]">
                          ৳{selectedOffer.priceBdt.toLocaleString()}
                        </div>
                        <div className="font-mono-tabular text-xs text-zinc-500 line-through">
                          ৳{selectedOffer.originalPriceBdt.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {checkoutError && (
                      <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs sm:text-sm text-rose-200 font-medium">
                        {checkoutError}
                      </div>
                    )}

                    {/* Segmented bKash / Nagad Selector */}
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0B0C10] border border-white/10">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bkash')}
                        className={`relative py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          paymentMethod === 'bkash' ? 'text-white' : 'text-zinc-400'
                        }`}
                      >
                        {paymentMethod === 'bkash' && (
                          <motion.span
                            layoutId="claude-pay-method"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#E2136E]/25 border border-[#E2136E]/60"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-2">
                          <span className="bg-white rounded px-1.5 py-0.5 flex items-center">
                            <BkashBadge className="h-4" />
                          </span>
                          <span>bKash</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('nagad')}
                        className={`relative py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          paymentMethod === 'nagad' ? 'text-white' : 'text-zinc-400'
                        }`}
                      >
                        {paymentMethod === 'nagad' && (
                          <motion.span
                            layoutId="claude-pay-method"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#F7941D]/25 border border-[#F7941D]/60"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-2">
                          <span className="bg-white rounded px-1.5 py-0.5 flex items-center">
                            <NagadBadge className="h-4" />
                          </span>
                          <span>Nagad</span>
                        </span>
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#0B0C10] border border-white/10 p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs text-zinc-400">
                          {paymentMethod === 'bkash'
                            ? 'bKash Personal (Send Money)'
                            : 'Nagad Personal (Send Money)'}
                        </div>
                        <div className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                          {activePayNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyPayNumber}
                        className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedWallet ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-300">
                          Sender {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={senderWallet}
                          onChange={(e) => setSenderWallet(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0C10] border border-white/15 text-sm font-mono-tabular text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-300">
                          Transaction ID (TrxID) *
                        </label>
                        <input
                          type="text"
                          required
                          value={trxId}
                          onChange={(e) => setTrxId(e.target.value)}
                          placeholder="যেমন: BL94X72K9P"
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0C10] border border-white/15 text-sm font-mono-tabular uppercase text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6B1A]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 rounded-xl bg-[#FF6B1A] hover:bg-[#ff7f38] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        Complete Order · ৳{selectedOffer.priceBdt.toLocaleString()}
                      </span>
                    </button>

                    <div className="text-xs text-zinc-400 text-center">
                      5–15 মিনিটে ডেলিভারি · সমস্যা হলে সরাসরি WhatsApp সাপোর্ট
                    </div>
                  </div>
                </form>
              )}
            </div>
          </section>
        </main>

        {/* Quiet Minimal Footer (No bKash/Nagad numbers displayed) */}
        <footer className="bg-[#07080B] border-t border-white/10 py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-zinc-400">
            <div className="space-y-1">
              <div className="font-display font-bold text-sm text-white">
                Claude Studio by {storeConfig.brandName}
              </div>
              <div>
                Hotline:{' '}
                <span className="font-mono-tabular text-zinc-200">
                  {storeConfig.supportPhoneDisplay}
                </span>{' '}
                · © {new Date().getFullYear()} {storeConfig.brandName}. All rights reserved.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href={`https://wa.me/${cleanAdminPhone}?text=${encodeURIComponent(
                  `হ্যালো ${storeConfig.brandName}, আমি Claude প্ল্যান সম্পর্কে জানতে চাই।`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF8A45] hover:text-white font-medium transition-colors"
              >
                WhatsApp Admin
              </a>
              <button
                type="button"
                onClick={onBackToMainStore}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Visit {storeConfig.brandName} Store
              </button>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};
