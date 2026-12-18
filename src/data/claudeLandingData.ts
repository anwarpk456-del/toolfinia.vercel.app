export interface ClaudeDurationOption {
  id: '1m' | '3m' | '12m';
  label: string;
  sublabel: string;
  priceBdt: number;
  originalPriceBdt: number;
  validityLabel: string;
  badge?: string;
  isCustomAdmin?: boolean;
}

export interface ClaudeApiPackage {
  id: 'api-100' | 'api-500';
  creditLabel: string;
  name: string;
  subtitle: string;
  priceBdt: number;
  originalPriceBdt: number;
  validityLabel: string;
  highlights: string[];
  recommended?: boolean;
}

export interface ClaudeSelectableOffer {
  id: string;
  productName: string;
  planLabel: string;
  validityLabel: string;
  priceBdt: number;
  originalPriceBdt: number;
  category: 'Starter' | 'Pro' | 'Max' | 'API Token';
}

export interface ClaudeReviewItem {
  id: string;
  initials: string;
  name: string;
  role: string;
  city: string;
  plan: string;
  rating: number;
  date: string;
  quote: string;
  outcome: string;
}

export interface ClaudeFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CLAUDE_POSTER_URL = '/assets/aistudio/Claude_pro_78aa77d7.jpg';

export interface ClaudeLandingConfig {
  starter1mPrice: number;
  starter1mOriginalPrice: number;
  pro1mPrice: number;
  pro1mOriginalPrice: number;
  pro3mPrice: number;
  pro3mOriginalPrice: number;
  customYearNote: string;
  max5xPrice: number;
  max5xOriginalPrice: number;
  max20xPrice: number;
  max20xOriginalPrice: number;
  api100Price: number;
  api100OriginalPrice: number;
  api500Price: number;
  api500OriginalPrice: number;
}

export interface SavedClaudeCustomRequest {
  id: string;
  purpose: string;
  teamSize: string;
  usage: string;
  duration: string;
  name: string;
  whatsapp: string;
  extraNote: string;
  submittedAt: string;
}

export const CLAUDE_CONFIG_STORAGE_KEY = 'toolfinia_claude_landing_config_v1';
export const CLAUDE_CUSTOM_REQUESTS_KEY = 'toolfinia_claude_custom_requests_v1';

export const DEFAULT_CLAUDE_LANDING_CONFIG: ClaudeLandingConfig = {
  starter1mPrice: 990,
  starter1mOriginalPrice: 2500,
  pro1mPrice: 990,
  pro1mOriginalPrice: 2500,
  pro3mPrice: 3390,
  pro3mOriginalPrice: 7780,
  customYearNote: '১ বছরের প্ল্যান কাস্টমাইজ করার জন্য সরাসরি অ্যাডমিনের সাথে যোগাযোগ করুন',
  max5xPrice: 4990,
  max5xOriginalPrice: 12500,
  max20xPrice: 8990,
  max20xOriginalPrice: 25000,
  api100Price: 990,
  api100OriginalPrice: 12200,
  api500Price: 1490,
  api500OriginalPrice: 61000,
};

export function loadClaudeLandingConfig(): ClaudeLandingConfig {
  try {
    const raw = localStorage.getItem(CLAUDE_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CLAUDE_LANDING_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CLAUDE_LANDING_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_CLAUDE_LANDING_CONFIG;
  }
}

export function saveClaudeLandingConfig(config: ClaudeLandingConfig): void {
  try {
    localStorage.setItem(CLAUDE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadClaudeCustomRequests(): SavedClaudeCustomRequest[] {
  try {
    const raw = localStorage.getItem(CLAUDE_CUSTOM_REQUESTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as SavedClaudeCustomRequest[];
    }
    // Migrate single legacy request if present
    const legacy = localStorage.getItem('toolfinia_claude_custom_req_v1');
    if (legacy) {
      const one = JSON.parse(legacy);
      if (one && one.name) {
        return [{ id: 'req-legacy', ...one } as SavedClaudeCustomRequest];
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function saveClaudeCustomRequests(list: SavedClaudeCustomRequest[]): void {
  try {
    localStorage.setItem(CLAUDE_CUSTOM_REQUESTS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export const CLAUDE_STARTER_FEATURES: string[] = [
  'Claude Sonnet & Fast Reasoning অ্যাক্সেস',
  'দৈনন্দিন প্রম্পট, রাইটিং ও স্টাডি সাপোর্ট',
  'ডকুমেন্ট, PDF ও ইমেজ অ্যানালাইসিস',
  'বাংলা ও ইংরেজি উভয় ভাষায় নিখুঁত আউটপুট',
  'ওয়েব ও মোবাইল অ্যাপ থেকে ব্যবহার সুবিধা',
  '৫–১৫ মিনিটে দ্রুত অ্যাক্টিভেশন ও সাপোর্ট',
];

export const CLAUDE_PRO_DURATIONS: ClaudeDurationOption[] = [
  {
    id: '1m',
    label: '১ মাস',
    sublabel: '1 Month',
    priceBdt: 990,
    originalPriceBdt: 2500,
    validityLabel: '1 Month · Claude Pro',
  },
  {
    id: '3m',
    label: '৩ মাস',
    sublabel: '3 Months',
    priceBdt: 3390,
    originalPriceBdt: 7780,
    validityLabel: '3 Months · Claude Pro Offer',
    badge: 'জনপ্রিয়',
  },
  {
    id: '12m',
    label: '১ বছর',
    sublabel: 'Custom Plan',
    priceBdt: 0,
    originalPriceBdt: 0,
    validityLabel: '1 Year · কাস্টমাইজ করতে অ্যাডমিনের সাথে যোগাযোগ করুন',
    badge: 'কাস্টম',
    isCustomAdmin: true,
  },
];

export const CLAUDE_PRO_FEATURES: string[] = [
  'Starter-এর তুলনায় ৫x বেশি ব্যবহারের লিমিট',
  'Claude Code & Design ইন্টিগ্রেশন সাপোর্ট',
  'জটিল Workflow Automation ও AI Agent সেটআপ',
  'Website ও Full-Stack App ডেভেলপমেন্ট অ্যাসিস্ট্যান্স',
  'Projects, Artifacts ও বড় কন্টেক্সট উইন্ডো',
  'পিক আওয়ারে প্রায়োরিটি অ্যাক্সেস ও ফুল সার্ভিস গ্যারান্টি',
];

export const CLAUDE_MAX_TIERS: ClaudeSelectableOffer[] = [
  {
    id: 'max-5x',
    productName: 'Claude Max (5x Capacity)',
    planLabel: 'Max 5x · 1 Month',
    validityLabel: '1 Month · Claude Max 5x',
    priceBdt: 4990,
    originalPriceBdt: 12500,
    category: 'Max',
  },
  {
    id: 'max-20x',
    productName: 'Claude Max (20x Heavy)',
    planLabel: 'Max 20x · 1 Month',
    validityLabel: '1 Month · Claude Max 20x',
    priceBdt: 8990,
    originalPriceBdt: 25000,
    category: 'Max',
  },
];

export const CLAUDE_MAX_FEATURES: string[] = [
  'Pro প্ল্যানের তুলনায় ৫x–২০x পর্যন্ত বিশাল ইউসেজ ক্যাপাসিটি',
  'সর্বাধুনিক Opus ও Extended Thinking প্রায়োরিটি অ্যাক্সেস',
  'বড় কোডবেস, SaaS ও এজেন্সি প্রজেক্টের জন্য আনলিমিটেড ফ্লো',
  'রিসার্চ রিপোর্ট, ভারী ডকুমেন্ট ও মাল্টি-স্টেপ অটোমেশন',
  'একাধিক ডিভাইস ও কাস্টম টিম ব্যবহারের উপযোগী পরামর্শ',
  'ডেডিকেটেড প্রায়োরিটি হোয়াটসঅ্যাপ সাপোর্ট ও রিপ্লেসমেন্ট কভারেজ',
];

export const CLAUDE_API_PACKAGES: ClaudeApiPackage[] = [
  {
    id: 'api-100',
    creditLabel: '$100 API Value',
    name: 'Claude Main API — $100 Credit',
    subtitle: 'ডেভেলপার, সলো প্রজেক্ট, n8n / Make অটোমেশন ও AI টুল ইন্টিগ্রেশনের জন্য সেরা',
    priceBdt: 990,
    originalPriceBdt: 12200,
    validityLabel: 'Claude Main API · $100 Credit',
    highlights: [
      'অফিশিয়াল $100 সমমূল্যের Claude Main API টোকেন ক্রেডিট',
      'Cursor, Cline, Roo Code, Claude Code ও কাস্টম অ্যাপে সাপোর্ট',
      'n8n, Make, Zapier ও Telegram/WhatsApp বটে দ্রুত কানেক্ট',
      'তাত্ক্ষণিক API Key ও সহজ সেটআপ গাইড ডেলিভারি',
    ],
  },
  {
    id: 'api-500',
    creditLabel: '$500 API Value',
    name: 'Claude Main API — $500 Credit',
    subtitle: 'প্রোডাকশন অ্যাপ, এজেন্সি অটোমেশন ও ভারী কোডিং টিমের জন্য সর্বোচ্চ সাশ্রয়ী প্যাক',
    priceBdt: 1490,
    originalPriceBdt: 61000,
    validityLabel: 'Claude Main API · $500 Credit',
    recommended: true,
    highlights: [
      'অফিশিয়াল $500 সমমূল্যের বিশাল Claude Main API টোকেন ক্রেডিট',
      'হাই-ভলিউম SaaS ব্যাকএন্ড, এজেন্ট ও কন্টিনিউয়াস কোড জেনারেশন',
      'সব প্রিমিয়াম মডেল এন্ডপয়েন্টে লো-লেটেন্সি রেসপন্স',
      'প্রায়োরিটি ডেলিভারি, API কনফিগ হেল্প ও রিপ্লেসমেন্ট সাপোর্ট',
    ],
  },
];

export const CUSTOM_PURPOSE_OPTIONS = [
  'কোডিং, ওয়েব ও অ্যাপ ডেভেলপমেন্ট',
  'কন্টেন্ট রাইটিং ও ডিজিটাল মার্কেটিং',
  'Workflow Automation ও AI Agents',
  'রিসার্চ, স্টাডি ও ডকুমেন্ট অ্যানালাইসিস',
  'এজেন্সি ও ক্লায়েন্ট প্রজেক্ট ডেলিভারি',
  'সবগুলো মিলিয়ে মিক্সড ব্যবহার',
];

export const CUSTOM_TEAM_OPTIONS = [
  'শুধু আমি (১ জন)',
  '২–৩ জন (ছোট টিম)',
  '৪–১০ জন (এজেন্সি)',
  '১০+ জন (অর্গানাইজেশন)',
];

export const CUSTOM_USAGE_OPTIONS = [
  'হালকা / দৈনিক ৩০–৬০ মিনিট',
  'মাঝারি / প্রফেশনাল ডেইলি কাজ',
  'ভারী / প্রতিদিন ৫+ ঘণ্টা',
  'API ইন্টিগ্রেশন / হাই ভলিউম',
];

export const CUSTOM_DURATION_OPTIONS = [
  '১ মাস (৳990)',
  '৩ মাস (৳3,390)',
  '১ বছর (কাস্টমাইজ করতে চাই)',
  'কাস্টম মাসিক / টিম প্ল্যান',
];

export const CLAUDE_ALL_OFFERS: ClaudeSelectableOffer[] = [
  {
    id: 'starter-1m',
    productName: 'Claude Starter Plan (1 Month)',
    planLabel: 'Starter · ১ মাস',
    validityLabel: '1 Month · Claude Starter',
    priceBdt: 990,
    originalPriceBdt: 2500,
    category: 'Starter',
  },
  ...CLAUDE_PRO_DURATIONS.filter((d) => !d.isCustomAdmin).map((d) => ({
    id: `pro-${d.id}`,
    productName: `Claude Pro Plan (${d.label})`,
    planLabel: `Pro · ${d.label}`,
    validityLabel: d.validityLabel,
    priceBdt: d.priceBdt,
    originalPriceBdt: d.originalPriceBdt,
    category: 'Pro' as const,
  })),
  ...CLAUDE_MAX_TIERS,
  ...CLAUDE_API_PACKAGES.map((a) => ({
    id: a.id,
    productName: a.name,
    planLabel: a.creditLabel,
    validityLabel: a.validityLabel,
    priceBdt: a.priceBdt,
    originalPriceBdt: a.originalPriceBdt,
    category: 'API Token' as const,
  })),
];

export const CLAUDE_REVIEWS: ClaudeReviewItem[] = [
  {
    id: 'rev-1',
    initials: 'TR',
    name: 'Tanvir Rahman',
    role: 'Full-Stack Developer',
    city: 'Dhaka',
    plan: 'Claude Main API · $500 Credit',
    rating: 5,
    date: '২ দিন আগে',
    quote:
      'মাত্র ১৪৯০ টাকায় $500 API ক্রেডিট পেয়ে Cursor ও Claude Code-এ পুরো একটা ক্লায়েন্ট প্রজেক্ট শেষ করেছি। পেমেন্টের ১২ মিনিটের মধ্যে কি ও সেটআপ গাইড পেয়ে গেছি।',
    outcome: '১ সপ্তাহে ২টি Next.js ডেলিভারি',
  },
  {
    id: 'rev-2',
    initials: 'SN',
    name: 'Sadia Nabila',
    role: 'Digital Agency Founder',
    city: 'Chattogram',
    plan: 'Claude Pro · ৩ মাস (৳3,390)',
    rating: 5,
    date: '৫ দিন আগে',
    quote:
      'আমাদের এজেন্সির কন্টেন্ট ও ক্লায়েন্ট ব্রিফ তৈরিতে আগে প্রতিদিন ঘণ্টার পর ঘণ্টা লাগত। কাস্টমাইজ ফর্ম ফিলআপ করার পর অ্যাডমিন আমাদের সঠিক প্ল্যান সাজেস্ট করে দিয়েছেন।',
    outcome: 'টিমের কন্টেন্ট প্রোডাকশন সময় ৬৫% কমেছে',
  },
  {
    id: 'rev-3',
    initials: 'MH',
    name: 'Mahfuzul Haque',
    role: 'Automation Freelancer',
    city: 'Sylhet',
    plan: 'Claude Main API · $100 Credit',
    rating: 5,
    date: '১ সপ্তাহ আগে',
    quote:
      'n8n আর WhatsApp অটোমেশন ক্লায়েন্টদের জন্য $100 API প্যাকটা নিয়েছিলাম। কোনো কার্ড ঝামেলা ছাড়াই বিকাশে পেমেন্ট করে কাজ শুরু করতে পেরেছি।',
    outcome: '৩টি অটোমেশন ফ্লো লাইভ চালু',
  },
  {
    id: 'rev-4',
    initials: 'AI',
    name: 'Ashikur Islam',
    role: 'Software Engineer',
    city: 'Rajshahi',
    plan: 'Claude Pro · ৩ মাস',
    rating: 5,
    date: '১ সপ্তাহ আগে',
    quote:
      'এক মাসের বদলে ৩ মাসের Pro প্ল্যান নিয়েছিলাম যাতে খরচ কমে। ডিবাগিং, রিফ্যাক্টরিং এবং সিস্টেম ডিজাইনের জন্য এত স্মুথ রেসপন্স আগে পাইনি।',
    outcome: 'দৈনিক ৩+ ঘণ্টা কোডিং সময় সাশ্রয়',
  },
  {
    id: 'rev-5',
    initials: 'FJ',
    name: 'Farhana Jahan',
    role: 'Research Analyst',
    city: 'Khulna',
    plan: 'Claude Starter · ১ মাস',
    rating: 5,
    date: '২ সপ্তাহ আগে',
    quote:
      'প্রথমে Starter ১ মাসের প্ল্যান নিয়ে টেস্ট করেছিলাম। বাংলা আর ইংরেজি রিসার্চ সামারির কোয়ালিটি দেখে এখন Pro-তে আপগ্রেড করার প্ল্যান করছি।',
    outcome: 'থিছিছ ও ৪টি রিপোর্ট দ্রুত সম্পন্ন',
  },
  {
    id: 'rev-6',
    initials: 'NK',
    name: 'Nayeem Karim',
    role: 'SaaS Product Builder',
    city: 'Dhaka',
    plan: 'Claude Max · 5x',
    rating: 5,
    date: '৩ সপ্তাহ আগে',
    quote:
      'আমাদের টিমের ভারী ব্যবহারের কারণে Max প্ল্যান দরকার ছিল। রাতের বেলাতেও হোয়াটসঅ্যাপে সাপোর্ট পেয়েছি এবং সবকিছু গ্যারান্টিসহ চলছে।',
    outcome: 'এক মাসে পুরো MVP বিল্ড সম্পন্ন',
  },
];

export const CLAUDE_FAQS: ClaudeFaqItem[] = [
  {
    id: 'faq-1',
    question: 'Starter, Pro এবং Max প্ল্যানের মধ্যে মূল পার্থক্য কী?',
    answer:
      'আমাদের প্ল্যান শুরু হয় ৳৯৯০ থেকে। ১ মাসের Starter প্ল্যান (৳৯৯০) হলো নতুন বা নিয়মিত ব্যক্তিগত ব্যবহারের জন্য। ৩ মাসের Pro প্ল্যান (৳৩,৩৯০) কোডিং, রাইটিং, Projects ও Workflow Automation-এর জন্য ৫x বেশি লিমিট দেয়। আর ১ বছরের কাস্টম প্ল্যান বা Max প্ল্যান (5x / 20x) হলো এজেন্সি ও হেভি ইউজারদের জন্য।',
  },
  {
    id: 'faq-2',
    question: '১ মাস, ৩ মাস নাকি ১ বছরের প্ল্যান কীভাবে নেবো?',
    answer:
      '১ মাসের প্ল্যানের মূল্য ৳৯৯০ এবং ৩ মাসের বিশেষ প্ল্যানের মূল্য ৳৩,৩৯০ (আগের মূল্য ৳৭,৭৮০)। আপনি যদি ১ বছরের প্ল্যান নিতে চান, তবে সেটি কাস্টমাইজ করার জন্য সরাসরি অ্যাডমিনের সাথে হোয়াটসঅ্যাপে বা কাস্টমাইজ ফর্মের মাধ্যমে যোগাযোগ করতে হবে।',
  },
  {
    id: 'faq-3',
    question: '১ বছরের কাস্টম বা টিম প্ল্যানের জন্য কীভাবে যোগাযোগ করবো?',
    answer:
      'আমাদের কাস্টমাইজ সেকশনে আপনার কাজের উদ্দেশ্য, কতজন মিলে ব্যবহার করবেন এবং পছন্দের মেয়াদ (১ বছর বা কাস্টম মাসিক) সিলেক্ট করে সাবমিট করুন। অ্যাডমিন আপনার তথ্য দেখে সরাসরি হোয়াটসঅ্যাপে জানিয়ে দেবেন কোন প্ল্যানটি আপনার জন্য সাফিসিয়েন্ট এবং কাস্টম প্রাইস কী হবে।',
  },
  {
    id: 'faq-4',
    question: 'Claude Main API $100 (৳990) ও $500 (৳1,490) কীভাবে কাজ করে?',
    answer:
      'পেমেন্ট কনফার্ম হওয়ার পর আপনাকে সরাসরি Claude Main API অ্যাক্সেস কী ও ব্যবহারের সহজ নির্দেশনা দেওয়া হবে। আপনি এটি Cursor, Cline, Claude Code, n8n, Make বা নিজের ওয়েব/মোবাইল অ্যাপে সরাসরি ব্যবহার করতে পারবেন।',
  },
  {
    id: 'faq-5',
    question: 'পেমেন্ট করার কতক্ষণের মধ্যে ডেলিভারি পাবো?',
    answer:
      'রেজিস্ট্রেশন ও বিকাশ/নগদ Send Money-এর TrxID সাবমিট করার সাধারণত ৫–১৫ মিনিটের মধ্যেই আপনার দেওয়া Gmail ও WhatsApp নম্বরে অ্যাক্টিভেশন বা API ডিটেইলস পৌঁছে যাবে।',
  },
  {
    id: 'faq-6',
    question: 'কোনো সমস্যা হলে রিপ্লেসমেন্ট বা সাপোর্ট পাবো কি?',
    answer:
      'হ্যাঁ, প্রতিটি প্ল্যানের সাথেই নির্ধারিত মেয়াদ অনুযায়ী সম্পূর্ণ সার্ভিস ওয়ারেন্টি ও ২৪/৭ হোয়াটসঅ্যাপ সাপোর্ট রয়েছে। কোনো ধরনের অ্যাক্সেস বা টেকনিক্যাল সমস্যা হলে সরাসরি আমাদের হেল্পলাইন বা হোয়াটসঅ্যাপে যোগাযোগ করলেই সমাধান করে দেওয়া হবে।',
  },
];
