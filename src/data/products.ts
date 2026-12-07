import { Product, StoreConfig, OrderRecord } from '../types';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: 'Toolfinia',
  tagline: 'Smarter Tools. Better You. — AI Subscriptions, Video Tools, Courses, PDF Ebooks & GitHub Repos',
  whatsappNumber: '8801923759961',
  supportPhoneDisplay: '01923759961',
  bkashNumber: '01923759961',
  nagadNumber: '01740075787',
  whatsappUrl: 'https://wa.me/8801923759961',
  telegramUrl: 'https://t.me/+8801923759961',
  instagramUrl: 'https://www.instagram.com/',
  coAdminEmails: [],
};

export const PREBUILT_STOCK_OUT_IDS = new Set<string>([
  'prod-5',
  'prod-6',
  'prod-8',
  'prod-9',
  'prod-10',
  'prod-11',
  'prod-12',
  'prod-13',
  'prod-15',
  'prod-16',
  'prod-17',
  'prod-18',
  'prod-19',
]);

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    slug: 'gemini-ai-pro',
    name: 'Google Gemini AI Pro – 18 Months Premium Subscription | Personal Email',
    imageUrl: '/assets/aistudio/file_0000000099e08211991baf538afacae2_cebd91c6.png',
    category: 'ai-subscriptions',
    categoryLabel: 'AI Subscriptions',
    validity: '18 Months · Personal Email',
    priceBdt: 399,
    originalPriceBdt: 2400,
    officialUsdLabel: '$19.99/mo (~৳2,450/mo)',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: '18 Months Subscription · Personal Email',
    soldCountLabel: '1,420+ Sold',
    bannerSubtitle: 'Gemini 4.0 Argon · Veo 3 & Flow · Antigravity',
    shortDescription:
      'Unlock the Full Power of Google AI – Gemini AI Pro (18 Months). Get access through your personal Google email to Gemini 4.0 Argon, Veo 3 & Flow, Unlimited AI Image Generation, NotebookLM, Google Antigravity, plus a FREE Prompt Engineering PDF Book!',
    fullDescription:
      "Unlock the Full Power of Google AI – Gemini AI Pro (18 Months)\n\nTake your creativity, productivity, research, and development to the next level with Google Gemini AI Pro – 18 Months Subscription.\n\nGet access through your personal Google email and explore Google's premium AI ecosystem, designed for creators, entrepreneurs, students, developers, and professionals.",
    features: [
      'Gemini 4.0 Argon: Access to the advertised powerful Gemini AI model.',
      'Veo 3 & Flow: Create stunning AI-generated videos.',
      'Unlimited AI Image Generation: Generate and explore creative visuals.',
      'NotebookLM: Your AI-powered research and knowledge assistant.',
      'Google Antigravity: Explore AI-powered vibe coding to build websites and mobile applications.',
      'Premium Google AI Models: Access to the included premium Google AI models and tools.',
      'FREE Bonus: Prompt Engineering PDF Book to help you get better results from AI.',
    ],
    deliverables: [
      'Duration: 18 Months',
      'Account Type: Personal Email',
      'Access: Google AI tools and features included in the offered subscription',
      'Bonus: Free Prompt Engineering PDF Book',
    ],
    deliveryTime: '5–10 Min Instant Activation',
    warrantyText: '18 Months Full Validity Guarantee · Personal Email',
  },
  {
    id: 'prod-2',
    slug: 'muse-ai',
    name: 'Meta Muse AI — Your Creative AI Studio for the Next Generation',
    imageUrl: '/assets/aistudio/file_000000003a608211801d7dbfa9dfd223_ba6a45ea.png',
    category: 'ai-tools',
    categoryLabel: 'AI & Video Tools',
    validity: 'Own Account (No VPN) · 1B–20B Token Recharge',
    priceBdt: 990,
    originalPriceBdt: 3500,
    officialUsdLabel: '$29/mo (~৳3,550)',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: 'Own Account (No VPN) · Token Recharge 1B–20B',
    soldCountLabel: '640+ Sold',
    bannerSubtitle: 'AI Video · Motion Graphics · Agents · 1B–20B Tokens',
    shortDescription:
      'Meta Muse AI — Your Creative Vision. Powered by AI. Create AI videos, motion graphics, images, audio & AI agents. Get Your Own Account (No VPN Hassle) or Recharge 1B–20B Tokens!',
    fullDescription:
      'Your Creative Vision. Powered by AI.\n\nCreate More. Imagine Bigger. Do More with AI.\n\nMeet Meta Muse AI — an advanced AI-powered creative platform designed to transform the way you create videos, motion graphics, visuals, and intelligent automated workflows.\n\nFrom content creators and digital marketers to designers, entrepreneurs, and creative professionals, Meta Muse AI brings powerful creative capabilities together in one place.\n\nGet Your Own Account or Recharge Tokens — Choose What Works for You.',
    features: [
      '01. AI Video Generation: Bring your ideas to life with AI-powered video creation. Transform creative concepts into engaging visual content for social media, marketing, storytelling, and more.',
      '02. Professional Motion Graphics: Explore AI-powered motion graphics capabilities to create dynamic visual experiences, animated elements, and engaging creative content.',
      '03. AI Agents & Automation: Discover intelligent AI agents and automation capabilities that can help streamline creative workflows and simplify repetitive tasks.',
      '04. AI Image Generation: Turn your imagination into visuals. Create unique images and explore new creative possibilities with AI-powered image generation.',
      '05. Audio & Voice Capabilities: Explore AI-powered audio and voice features to support your creative projects and multimedia workflows.',
      '06. Much More to Explore: Meta Muse AI offers an expanding creative environment for people who want to explore the possibilities of modern AI technology.',
    ],
    deliverables: [
      'OPTION 01: Your Own Meta Muse AI Account (No VPN Hassle)',
      'OPTION 02: Meta Muse AI Token Recharge (1 Billion to 20 Billion Tokens)',
      'AI Video Generation, Motion Graphics, AI Agents, Image & Audio Tools',
      'Dedicated Toolfinia Customer Support & Assistance Throughout Purchase',
    ],
    planOptions: [
      {
        label: 'OPTION 01 — Your Own Meta Muse AI Account (No VPN Hassle)',
        priceBdt: 990,
        originalPriceBdt: 3500,
      },
      {
        label: 'OPTION 02 — Meta Muse AI Token Recharge (1B – 20B Tokens)',
        priceBdt: 990,
        originalPriceBdt: 3500,
      },
    ],
    productFaqs: [
      {
        question: 'Q1. What is Meta Muse AI?',
        answer:
          'Meta Muse AI is an AI-powered creative platform that offers capabilities for video generation, motion graphics, image creation, AI agents, automation, and more.',
      },
      {
        question: 'Q2. Do I need a VPN to access my own account?',
        answer: 'Our own-account option is offered without the hassle of VPN configuration.',
      },
      {
        question: 'Q3. Can I purchase tokens without getting a new account?',
        answer:
          'Yes. If you already have access to Meta Muse AI, you can choose our token recharge option.',
      },
      {
        question: 'Q4. What token recharge options are available?',
        answer: 'Token recharge options start from 1 Billion and go up to 20 Billion tokens.',
      },
      {
        question: 'Q5. Who should use Meta Muse AI?',
        answer:
          'Content creators, designers, video editors, digital marketers, entrepreneurs, and anyone interested in AI-powered creative tools can explore Meta Muse AI.',
      },
      {
        question: 'Q6. How can I order from Toolfinia?',
        answer:
          'Simply contact our team through the available ordering options on our website or Facebook page. Our team will guide you through the process.',
      },
    ],
    deliveryTime: '5–15 Min Instant Access',
    warrantyText: 'Trusted & Secure · Instant Access · Toolfinia Support',
  },
  {
    id: 'prod-3',
    slug: 'lovable-pro-lite',
    name: 'Lovable (লাভএবল) — ১২ মাসের প্ল্যান (৩০০ ক্রেডিট)',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_3yxdzi3yxdzi3yxd_eb947eff.jpg',
    category: 'ai-subscriptions',
    categoryLabel: 'AI Subscriptions',
    validity: '১২ মাসের প্ল্যান · ৩০০ ক্রেডিট (Lite / Pro)',
    priceBdt: 1399,
    originalPriceBdt: 6500,
    officialUsdLabel: '$20/mo (~৳2,500/mo)',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: '১২ মাসের প্ল্যান · ৩০০ ক্রেডিট',
    soldCountLabel: '844 Sold',
    bannerSubtitle: 'SaaS টুল · মোবাইল অ্যাপস · ওয়েবসাইট',
    shortDescription:
      'কোডিং ছাড়াই প্রম্পট দিয়ে প্রফেশনাল SaaS টুল, মোবাইল অ্যাপস (Android & iOS) এবং ওয়েবসাইট ও ল্যান্ডিং পেজ তৈরি করুন। ১২ মাসের ভ্যালিডিটি ও ৩০০ ক্রেডিট।',
    fullDescription:
      'Lovable (লাভএবল) দিয়ে যেকোনো আইডিয়াকে মাত্র কয়েক মিনিটে ফুল-স্ট্যাক SaaS অ্যাপ্লিকেশন, মোবাইল অ্যাপ (অ্যান্ড্রয়েড ও আইওএস), এবং মডার্ন ওয়েবসাইট ও ল্যান্ডিং পেজে রূপান্তর করুন। আমাদের স্পেশাল ১২ মাসের প্ল্যানে পাচ্ছেন ৩০০ ক্রেডিট এবং লাভএবল লাইট অথবা লাভএবল প্রো চুজ করার সুবিধা।',
    features: [
      'SaaS টুল: সম্পূর্ণ রেডিমেড ড্যাশবোর্ড, অথেনটিকেশন ও পেমেন্ট ইন্টিগ্রেশন',
      'মোবাইল অ্যাপস (অ্যান্ড্রয়েড ও আইওএস): রেসপনসিভ ও ক্রস-প্ল্যাটফর্ম অ্যাপ বিল্ডার',
      'ওয়েবসাইট ও ল্যান্ডিং পেজ: হাই-কনভার্টিং পোর্টফোলিও, ই-কমার্স ও এজেন্সি সাইট',
      '১২ মাসের প্ল্যান + ৩০০ ক্রেডিট (Lovable Lite / Lovable Pro অপশন)',
      '১-ক্লিক Supabase ডাটাবেস ও GitHub রিপোজিটরি সিঙ্ক সুবিধা',
      '১০০% অফিশিয়াল অ্যাক্টিভেশন এবং ১২ মাসের ফুল রিপ্লেসমেন্ট ওয়ারেন্টি',
    ],
    deliverables: [
      'আপনার পার্সোনাল ইমেইলে Lovable Lite / Pro ১২ মাসের অ্যাক্টিভেশন',
      '৩০০ প্রম্পট ও জেনারেশন ক্রেডিট ব্যালেন্স',
      'SaaS, মোবাইল অ্যাপ ও ওয়েবসাইট তৈরির কমপ্লিট গাইডলাইন',
      '১২ মাসের ১০০% অফিশিয়াল রিপ্লেসমেন্ট গ্যারান্টি',
    ],
    planOptions: [
      {
        label: 'Lovable Lite — ১২ মাসের প্ল্যান (৩০০ ক্রেডিট)',
        priceBdt: 1399,
        originalPriceBdt: 6500,
      },
      {
        label: 'Lovable Pro — ১২ মাসের প্ল্যান (৩০০ ক্রেডিট + প্রাইভেট প্রজেক্ট)',
        priceBdt: 2199,
        originalPriceBdt: 12000,
      },
    ],
    deliveryTime: '5–15 Min Instant Delivery',
    warrantyText: '১২ মাসের ১০০% ফুল ভ্যালিডিটি গ্যারান্টি',
  },
  {
    id: 'prod-4',
    slug: 'chatgpt-plus-owner',
    name: 'ChatGPT Plus Owner Mail (GPT-6 Astra & o3 Pro)',
    imageUrl: '/assets/aistudio/Chatgpt_Astra_6_dcc9a85e.jpg',
    category: 'ai-subscriptions',
    categoryLabel: 'AI Subscriptions',
    validity: '1 Month Private Owner Account',
    priceBdt: 499,
    originalPriceBdt: 2500,
    officialUsdLabel: '$20/mo (~৳2,500)',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: 'Personal Mail · Private Workspace',
    soldCountLabel: '1,890+ Sold',
    bannerSubtitle: 'GPT-6 Astra · Sora · DALL·E 3',
    shortDescription:
      '100% private ChatGPT Plus subscription activated directly on your own personal email with full chat history privacy.',
    fullDescription:
      'Say goodbye to shared accounts with rate-limit errors. Get official ChatGPT Plus activated directly on your personal email address with full access to GPT-6 Astra capabilities, o3-mini-high, Deep Research, Sora Video, and Advanced Voice Mode.',
    features: [
      'Activated on Your Own Personal Email (100% Private Chat History)',
      'Full Access to Flagship GPT Models, Deep Research & Code Interpreter',
      'DALL·E 3 HD Image Generation & Sora Video Access',
      'Custom GPTs, Canvas Mode & File Uploads without Shared Limits',
    ],
    planOptions: [
      {
        label: 'ChatGPT Plus Shared Workspace (1 Month)',
        priceBdt: 249,
        originalPriceBdt: 1200,
      },
      {
        label: 'ChatGPT Plus Personal Owner Mail (1 Month)',
        priceBdt: 499,
        originalPriceBdt: 2500,
      },
    ],
    deliveryTime: '5–10 Min Instant Activation',
    warrantyText: 'Full 30-Day Official Warranty',
  },
  {
    id: 'prod-5',
    slug: 'capcut-pro',
    name: 'CapCut Pro Official (PC, Mac, Android & iOS)',
    category: 'design-tools',
    categoryLabel: 'Editing Products',
    validity: '1 Year All-Device Pro License',
    priceBdt: 399,
    originalPriceBdt: 2200,
    officialUsdLabel: '$9.99/mo (~৳1,250/mo)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '12 Months · PC + Mobile Sync',
    soldCountLabel: '1,120+ Sold',
    bannerSubtitle: '4K 60fps · Auto Captions · Pro FX',
    shortDescription:
      'Unlock all CapCut Pro effects, auto-captions, AI background removal, and 4K 60fps export across Desktop and Mobile.',
    fullDescription:
      'The ultimate video editing subscription for Bangladeshi Reels, Shorts, YouTube, and freelance video editors. Works seamlessly on Windows, macOS, Android, and iPhone with 100GB cloud space.',
    features: [
      'Works on Windows PC, Mac, Android & iOS simultaneously',
      'All Pro Transitions, Keyframe Effects, Color Grading & Lut Packs',
      'AI Auto-Captions, Vocal Isolation & 1-Click Background Removal',
      'No Watermark — Export up to 4K 60fps HDR',
    ],
    planOptions: [
      {
        label: 'CapCut Pro — 1 Month Official Access',
        priceBdt: 149,
        originalPriceBdt: 600,
      },
      {
        label: 'CapCut Pro — 1 Year All-Device License',
        priceBdt: 399,
        originalPriceBdt: 2200,
      },
    ],
    deliveryTime: '5–10 Min Instant Delivery',
    warrantyText: '365 Days Full Replacement Guarantee',
  },
  {
    id: 'prod-6',
    slug: 'codex-api',
    name: 'OpenAI Codex & Cursor IDE Pro API Pack',
    category: 'ai-tools',
    categoryLabel: 'AI & Video Tools',
    validity: 'High-Speed Developer API Key',
    priceBdt: 699,
    originalPriceBdt: 3000,
    officialUsdLabel: '$25 API Credit Value',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: 'Developer API · Cursor / VS Code',
    soldCountLabel: '410+ Sold',
    bannerSubtitle: 'Plug into Cursor, Windsurf & Cline',
    shortDescription:
      'High-speed OpenAI Codex & GPT-4o developer API key compatible with Cursor, VS Code Cline, and custom apps.',
    fullDescription:
      'Supercharge your coding workflow inside VS Code, Cursor, Roo Code, and Cline with low-latency API access and generous token limits without needing an international dual-currency card.',
    features: [
      'Direct API Key Compatible with Cursor, Cline, Continue & Custom Apps',
      'Low-Latency Code Completion, Refactoring & Multi-File Agent Edits',
      'No International Credit Card Required — Pay with bKash/Nagad',
      'Real-Time Usage Dashboard & Instant Key Delivery',
    ],
    deliveryTime: '5–15 Min Instant Delivery',
    warrantyText: 'Full Credit Balance Guarantee',
  },
  {
    id: 'prod-7',
    slug: 'claude-api',
    name: 'Claude Pro – Your AI-Powered Productivity Partner',
    imageUrl: '/assets/aistudio/FB_IMG_1795347632736_70a2109c.jpg',
    category: 'ai-subscriptions',
    categoryLabel: 'AI Subscriptions',
    validity: '১ বছরের সার্ভিস গ্যারান্টি · Unlimited Usage Package',
    priceBdt: 3390,
    originalPriceBdt: 7780,
    officialUsdLabel: 'Regular Price: ৳৭,৭৮০',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: 'বিশেষ অফার · Unlimited Usage · ১ বছরের গ্যারান্টি',
    soldCountLabel: '980+ Sold',
    bannerSubtitle: 'Unlimited Usage · Claude Code · Claude Design · 1 Year Guarantee',
    shortDescription:
      'শুধু AI ব্যবহার নয়, এবার AI দিয়েই নিজের কাজের গতি ও সক্ষমতা বাড়ান। Workflow Automation, Website & App Development, Coding, Design ও Content Creation — ১ বছরের গ্যারান্টিসহ বিশেষ অফারে মাত্র ৳৩,৩৯০!',
    fullDescription:
      'শুধু AI ব্যবহার নয়, এবার AI দিয়েই নিজের কাজের গতি ও সক্ষমতা বাড়ান।\n\nআপনার আইডিয়া থেকে শুরু করে জটিল Workflow Automation, Website Development, App Development, Coding, Design এবং Professional Content Creation — সবকিছুতেই আপনার শক্তিশালী AI পার্টনার Claude Pro।\n\nClaude-এর Advanced AI Intelligence ব্যবহার করে আপনার দৈনন্দিন কাজকে করুন আরও সহজ, দ্রুত এবং কার্যকর।',
    features: [
      '01. Advanced AI Intelligence: জটিল প্রশ্নের উত্তর, গভীর বিশ্লেষণ, Research, Problem Solving এবং Professional Writing-এর জন্য ব্যবহার করুন Claude-এর শক্তিশালী AI Capabilities।',
      '02. Claude Code – Build Without Limits: আপনার আইডিয়াকে বাস্তবে রূপ দিন। Claude Code-এর সাহায্যে Coding, Debugging, Software Development এবং Complex Development Workflow পরিচালনা করুন।',
      '03. Claude Design – Turn Ideas Into Designs: আপনার Creative Ideas-কে Professional Design-এ রূপ দিতে Claude Design ব্যবহার করুন। UI/UX Concepts, Visual Design এবং Creative Projects নিয়ে কাজ করুন।',
      '04. Claude Cowork – Your AI Workspace: জটিল ও একাধিক ধাপের কাজ পরিচালনা, তথ্য বিশ্লেষণ এবং বিভিন্ন Productivity Workflow-তে AI-এর সহায়তা নিন।',
      '05. Website & Application Development: Website থেকে শুরু করে Complex Web Applications, Software Projects এবং নতুন Digital Products তৈরির কাজে Claude-কে আপনার Development Partner হিসেবে ব্যবহার করুন।',
      '06. Professional Content & Video Workflow: ভিডিওর Script, Storyboard, Content Strategy, Creative Ideas, Marketing Copy এবং Production Planning তৈরি করুন আরও সহজে।',
      '07. Complex Workflow & Automation: জটিল কাজকে ছোট ছোট ধাপে ভাগ করুন, Workflow পরিকল্পনা করুন এবং আপনার Business ও Productivity Automation-এর জন্য AI ব্যবহার করুন।',
    ],
    deliverables: [
      'Unlimited Usage Package',
      '১ বছরের সার্ভিস গ্যারান্টি',
      'ঝামেলামুক্ত ব্যবহার',
      'TOOLFINIA-এর নির্ভরযোগ্য সার্ভিস',
    ],
    productFaqs: [
      {
        question: 'Claude Pro-এর দাম কত?',
        answer: 'মাত্র ৩,৩৯০ টাকা (আগের প্রাইস ছিল ৭,৭৮০ টাকা)।',
      },
      {
        question: 'কতদিনের গ্যারান্টি পাব?',
        answer: 'আপনি পাবেন ১ বছরের সার্ভিস গ্যারান্টি।',
      },
      {
        question: 'Unlimited Usage বলতে কী বোঝায়?',
        answer:
          'এই অফারে Unlimited Usage Package অন্তর্ভুক্ত। তবে ব্যবহারের ক্ষেত্রে প্ল্যাটফর্মের প্রযোজ্য Usage Policy ও Technical Limits কার্যকর হতে পারে।',
      },
      {
        question: 'Claude Code এবং Claude Design ব্যবহার করা যাবে?',
        answer:
          'আপনার কেনা প্যাকেজে সংশ্লিষ্ট ফিচার ও অ্যাক্সেস অন্তর্ভুক্ত থাকলে সেগুলো ব্যবহার করতে পারবেন।',
      },
      {
        question: 'কোনো সমস্যা হলে কী করব?',
        answer:
          'সার্ভিস-সংক্রান্ত সমস্যায় TOOLFINIA Customer Support-এর সঙ্গে যোগাযোগ করতে পারবেন।',
      },
    ],
    deliveryTime: '৫–১৫ মিনিট ইনস্ট্যান্ট ডেলিভারি',
    warrantyText: '১ বছরের সার্ভিস গ্যারান্টি · TOOLFINIA',
  },
  {
    id: 'prod-8',
    slug: 'notion-pro',
    name: 'Notion Plus + Unlimited Notion AI (1 Year)',
    category: 'productivity',
    categoryLabel: 'Productivity & VPN',
    validity: '12 Months Personal Email Upgrade',
    priceBdt: 349,
    originalPriceBdt: 2800,
    officialUsdLabel: '$18/mo (~৳2,200)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '12 Months · Personal Email',
    soldCountLabel: '530+ Sold',
    bannerSubtitle: 'Notion Plus + Unlimited AI Writer',
    shortDescription:
      'Upgrade your personal Notion workspace with Notion Plus and Unlimited Notion AI for 12 months.',
    fullDescription:
      'Organize your agency, study notes, client projects, and second brain with Notion Plus and built-in Notion AI activated directly on your own email.',
    features: [
      'Direct Upgrade on Your Existing Personal Notion Email',
      'Unlimited File Uploads, Custom Sites & 30-Day Page History',
      'Built-in Notion AI for Summarizing, Writing & Action Items',
      '12 Months Full Validity Warranty',
    ],
    deliveryTime: '10–20 Min Activation',
    warrantyText: '12 Months Full Validity Guarantee',
  },
  {
    id: 'prod-9',
    slug: 'vpn-bundle',
    name: 'Premium High-Speed VPN (Nord / Express / Surfshark)',
    category: 'productivity',
    categoryLabel: 'Productivity & VPN',
    validity: '1 Year Multi-Device Access',
    priceBdt: 299,
    originalPriceBdt: 1800,
    officialUsdLabel: '$12.95/mo (~৳1,580)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '1 Year · 100+ Global Locations',
    soldCountLabel: '920+ Sold',
    bannerSubtitle: 'Ultra-Fast USA / UK / SG Servers',
    shortDescription:
      'Ultra-fast, zero-log encrypted VPN with dedicated USA, UK, Singapore, and 100+ country servers for 1 full year.',
    fullDescription:
      'Ideal for freelancers, remote workers, international client calls, and streaming. Connect seamlessly on Windows, Mac, Android, and iOS with high-speed WireGuard/NordLynx protocols.',
    features: [
      '100+ Country Locations Including USA, UK, Canada & Singapore',
      'Ultra-Low Ping & High-Speed Streaming / Freelancing Stability',
      'Works on PC, Mac, Android & iPhone with Kill-Switch Protection',
      '1 Year Full Replacement Warranty',
    ],
    deliveryTime: '5–10 Min Instant Delivery',
    warrantyText: '365 Days Full Replacement Warranty',
  },
  {
    id: 'prod-10',
    slug: 'wordwall-pro',
    name: 'Wordwall Pro Plan — Interactive Teaching Suite',
    category: 'productivity',
    categoryLabel: 'Productivity & VPN',
    validity: '12 Months Pro Educator Account',
    priceBdt: 449,
    originalPriceBdt: 2000,
    officialUsdLabel: '$9/mo (~৳1,100)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '12 Months · 30+ Activity Templates',
    soldCountLabel: '310+ Sold',
    bannerSubtitle: 'Unlimited Quizzes & Printables',
    shortDescription:
      'Create unlimited interactive quizzes, classroom games, and printable PDF worksheets with Wordwall Pro.',
    fullDescription:
      'Designed for teachers, trainers, coaching centers, and EdTech creators. Unlock all 30+ interactive game templates and printable PDF exports.',
    features: [
      'Unlimited Interactive Activities & Printable PDF Worksheets',
      '30+ Pro Game Templates (Maze Chase, Airplane, Match Up & More)',
      'Student Leaderboard Tracking & Assignment Sharing',
      '12 Months Full Pro Validity',
    ],
    deliveryTime: '10–15 Min Delivery',
    warrantyText: '12 Months Full Replacement Warranty',
  },
  {
    id: 'prod-11',
    slug: 'elevenlabs',
    name: 'ElevenLabs Creator — AI Voice Cloning & Dubbing',
    category: 'ai-tools',
    categoryLabel: 'AI & Video Tools',
    validity: '1 Month Creator Character Pack',
    priceBdt: 449,
    originalPriceBdt: 2600,
    officialUsdLabel: '$22/mo (~৳2,680)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: 'Bengali + 29 Languages · Voice Clone',
    soldCountLabel: '690+ Sold',
    bannerSubtitle: 'Human-Like AI Voice & Dubbing',
    shortDescription:
      'Generate studio-quality Bengali, English, and Hindi voiceovers for YouTube automation, reels, and audiobooks.',
    fullDescription:
      'The gold standard in realistic AI speech synthesis. Clone voices in 60 seconds, generate emotional storytelling audio, and monetize faceless YouTube and Facebook channels safely.',
    features: [
      'Instant Voice Cloning & Multilingual v2 Engine (Supports Bengali & English)',
      'Commercial Monetization Rights for YouTube, Facebook & TikTok',
      'High-Bitrate Studio Audio Export + AI Sound Effects',
      '30 Days Full Validity Guarantee',
    ],
    deliveryTime: '5–15 Min Instant Delivery',
    warrantyText: '30 Days Full Replacement Guarantee',
  },
  {
    id: 'prod-12',
    slug: 'zoom-pro',
    name: 'Zoom Pro Workplace (Unlimited 30-Hr Meetings)',
    category: 'productivity',
    categoryLabel: 'Productivity & VPN',
    validity: '1 Month / 1 Year Host License',
    priceBdt: 349,
    originalPriceBdt: 1900,
    officialUsdLabel: '$15.99/mo (~৳1,950)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: 'No 40-Min Limit · 100–300 Participants',
    soldCountLabel: '480+ Sold',
    bannerSubtitle: 'Cloud Recording + AI Companion',
    shortDescription:
      'Remove the 40-minute limit! Host uninterrupted 30-hour meetings with Cloud Recording, Co-Hosts, and Zoom AI Companion.',
    fullDescription:
      'Perfect for online classes, webinars, corporate meetings, and coaching batches. Activated directly on your email with full host controls.',
    features: [
      'Remove 40-Minute Limit — Host Up to 30 Hours Per Session',
      'Co-Host, Breakout Rooms, Polls, Live Streaming & Cloud Recording',
      'Built-in Zoom AI Companion for Automatic Meeting Summaries',
      'Activated on Your Personal Email with Full Warranty',
    ],
    deliveryTime: '5–15 Min Instant Activation',
    warrantyText: '100% Full Term Host Warranty',
  },
  {
    id: 'prod-13',
    slug: 'framer-pro',
    name: 'Framer Pro — No-Code Web Design & CMS Plan',
    category: 'design-tools',
    categoryLabel: 'Editing Products',
    validity: '12 Months Pro Workspace Plan',
    priceBdt: 599,
    originalPriceBdt: 3600,
    officialUsdLabel: '$30/mo (~৳3,650)',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '12 Months · Custom Domain + CMS',
    soldCountLabel: '360+ Sold',
    bannerSubtitle: 'Figma-to-Live Website in 1 Click',
    shortDescription:
      'Publish ultra-fast animated websites with custom domains, CMS collections, and Figma-to-Framer import.',
    fullDescription:
      'Build award-winning agency sites, SaaS landing pages, and client portfolios without writing code. Includes Framer AI localization and high-speed global CDN hosting.',
    features: [
      'Custom Domain Connection + High-Speed Global SSL Hosting',
      'CMS Collections for Blogs, Case Studies & Dynamic Pages',
      '1-Click Figma to Framer Paste with Smooth 60fps Scroll Animations',
      '12 Months Full Validity Guarantee',
    ],
    deliveryTime: '10–20 Min Activation',
    warrantyText: '12 Months Full Validity Warranty',
  },
  {
    id: 'prod-14',
    slug: 'ai-fullstack-course',
    name: 'AI চ্যাম্পিয়নস: ৯-ইন-১ প্রিমিয়াম AI মাস্টারক্লাস বান্ডেল (সম্পূর্ণ বাংলায়)',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_qre1wbqre1wbqre1_67c2a4d4.jpeg',
    category: 'courses',
    categoryLabel: 'Courses',
    validity: 'লাইফটাইম Google Drive অ্যাক্সেস + ফ্রি আপডেট',
    priceBdt: 299,
    originalPriceBdt: 5999,
    officialUsdLabel: 'Official Price: ৳৫,৯৯৯/-',
    inStock: true,
    stockQuantity: 50,
    isHeroFeatured: true,
    kickerTag: '৯-ইন-১ মাস্টারক্লাস · মাত্র ৳২৯৯/-',
    soldCountLabel: '1,250+ Sold',
    bannerSubtitle: 'AI Video, Image, Voice, Automation & Prompt Engineering',
    shortDescription:
      'বর্তমান প্রযুক্তির যুগে নিজেকে এগিয়ে রাখতে সবচেয়ে চাহিদাসম্পন্ন ৯টি প্রিমিয়াম AI কোর্স এখন শিখুন সহজ বাংলা ভাষায়। পেমেন্টের ৫-১৫ মিনিটেই গুগল ড্রাইভে আজীবন অ্যাক্সেস!',
    fullDescription:
      'বর্তমান প্রযুক্তির যুগে নিজেকে এগিয়ে রাখতে সবচেয়ে চাহিদাসম্পন্ন AI স্কিলগুলো এখন শিখুন সহজ বাংলা ভাষায়। AI চ্যাম্পিয়নস বান্ডেলে আপনি পাচ্ছেন ৯টি প্রিমিয়াম কোর্স একসাথে—যার মাধ্যমে AI Video Generation, AI Image Design, Voice Cloning, Workflow Automation এবং Prompt Engineering শিখে ফ্রিল্যান্সিং, কন্টেন্ট ক্রিয়েশন বা নিজের বিজনেসে কাজে লাগাতে পারবেন। কোনো পূর্ব অভিজ্ঞতার প্রয়োজন নেই, একদম বেসিক থেকে অ্যাডভান্সড পর্যন্ত স্টেপ-বাই-স্টেপ দেখানো হয়েছে।',
    features: [
      '১. মাস্টারিং প্রম্পট ইঞ্জিনিয়ারিং (ChatGPT, Claude ও Gemini অ্যাডভান্সড কমান্ড টেকনিক)',
      '২. প্রফেশনাল AI ভিডিও জেনারেশন ও এডিটিং (Runway, Sora, Pika ও CapCut AI)',
      '৩. হাই-কোয়ালিটি AI ইমেজ ও গ্রাফিক্স ডিজাইন (Midjourney, Leonardo AI ও কমার্শিয়াল ডিজাইন)',
      '৪. রিয়েলিস্টিক AI ভয়েস ওভার এবং অডিও ক্লোনিং (ElevenLabs ও স্টুডিও গ্রেড ভয়েস)',
      '৫. নো-কোড AI ওয়ার্কফ্লো ও বিজনেস অটোমেশন (Make, Zapier ও AI Agent সেটআপ)',
      '৬. ফোর্বস স্টাইল ও ভাইরাল শর্টস/রিলস এডিটিং মাস্টারক্লাস',
      '৭. ইউটিউব ও ফেসবুক ফ্যাক্সলেস (Faceless) কন্টেন্ট মনিটাইজেশন গাইডলাইন',
      '৮. AI ওয়েবসাইট ও ল্যান্ডিং পেজ বিল্ডিং (কোডিং ছাড়াই প্রজেক্ট তৈরি)',
      '৯. AI স্কিল দিয়ে ফ্রিল্যান্সিং ও ক্লায়েন্ট হান্টিং সিক্রেটস (Fiverr, Upwork ও Direct Clients)',
    ],
    deliverables: [
      '৯টি পূর্ণাঙ্গ প্রিমিয়াম বাংলা ভিডিও কোর্সের হাই-স্পিড Google Drive অ্যাক্সেস',
      'কোর্সে ব্যবহৃত সকল প্রম্পট শিট, রিসোর্স ফাইল ও প্র্যাকটিস টেমপ্লেট',
      'লাইফটাইম ডাউনলোড ও যেকোনো সময় দেখার সুবিধা + ভবিষ্যৎ আপডেট ফ্রি',
      'Toolfinia ২৪/৭ ডেডিকেটেড WhatsApp সাপোর্ট',
    ],
    deliveryTime: '5–15 Min Instant Google Drive Delivery',
    warrantyText: '১০০% লাইফটাইম গুগল ড্রাইভ অ্যাক্সেস গ্যারান্টি',
  },
  {
    id: 'prod-15',
    slug: 'ai-video-monetization-course',
    name: 'AI Video Creation & YouTube/FB Monetization Bootcamp',
    category: 'courses',
    categoryLabel: 'Courses',
    validity: 'Lifetime Video Access + Asset Pack',
    priceBdt: 399,
    originalPriceBdt: 3000,
    officialUsdLabel: 'Regular ৳3,000 Bootcamp',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '35+ HD Lessons · Viral Faceless System',
    soldCountLabel: '620+ Sold',
    bannerSubtitle: 'AI Documentary, Reels & Monetization',
    shortDescription:
      'Step-by-step Bengali course on creating viral AI documentaries, 3D animations, and monetizing Facebook & YouTube.',
    fullDescription:
      'Learn the exact workflow used by top faceless channels to script, voice, animate, and edit high-retention videos using ElevenLabs, Midjourney, Kling, Runway, and CapCut Pro.',
    features: [
      '35+ HD Practical Modules on Faceless YouTube & Facebook Monetization',
      'Complete AI Video Pipeline: Script → Voice → Visuals → CapCut Pro Edit',
      'Includes 20GB+ Copyright-Free Sound FX, Overlays & Viral Hook Templates',
      'Lifetime Google Drive Access with Instant Delivery',
    ],
    deliveryTime: '5–10 Min Instant Google Drive Delivery',
    warrantyText: 'Lifetime Google Drive Access Guarantee',
  },
  {
    id: 'prod-16',
    slug: 'ai-freelancing-ebook-bundle',
    name: 'AI Prompt Engineering & Freelancing 12-Ebook Mega Vault',
    category: 'ebooks',
    categoryLabel: 'PDF Books & Ebooks',
    validity: 'Lifetime PDF Download (12 Books + 10K Prompts)',
    priceBdt: 199,
    originalPriceBdt: 1200,
    officialUsdLabel: '12 Premium PDF Books',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '12 PDF Books · 10,000+ Ready Prompts',
    soldCountLabel: '950+ Sold',
    bannerSubtitle: 'Copy-Paste Prompts & Client Guides',
    shortDescription:
      '12 actionable PDF books + 10,000+ copy-paste ChatGPT, Claude, and Midjourney prompts for freelancers and marketers.',
    fullDescription:
      'A curated digital library covering AI copywriting, SEO automation, Fiverr/Upwork client acquisition, and prompt engineering frameworks in clean, searchable PDF format.',
    features: [
      '12 Complete High-Resolution PDF Books (Bengali & English)',
      '10,000+ Categorized Prompts for Coding, Marketing, SEO & Design',
      'Cold Email, Upwork Proposal & Client Closing Playbooks Included',
      'Instant Google Drive Download on Mobile, Tablet & PC',
    ],
    deliveryTime: '5 Min Instant PDF Link Delivery',
    warrantyText: 'Lifetime Download & Re-Access Guarantee',
  },
  {
    id: 'prod-17',
    slug: 'fullstack-architecture-pdf-vault',
    name: 'Modern Full-Stack, System Design & SaaS 15-PDF Book Library',
    category: 'ebooks',
    categoryLabel: 'PDF Books & Ebooks',
    validity: 'Lifetime PDF Vault + Notion Cheatsheets',
    priceBdt: 249,
    originalPriceBdt: 1500,
    officialUsdLabel: '15 Developer Handbooks',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '15 PDF Handbooks · Interview & SaaS',
    soldCountLabel: '540+ Sold',
    bannerSubtitle: 'React, Next.js, Node & System Design',
    shortDescription:
      '15 practical developer PDF books covering Next.js 15, TypeScript, System Design interviews, PostgreSQL, and Docker.',
    fullDescription:
      'Level up from junior coder to production software engineer. Includes visual architecture diagrams, database indexing checklists, and real-world system design case studies.',
    features: [
      '15 Complete Developer PDF Handbooks + Architecture Diagrams',
      'Covers React/Next.js, Node.js, System Design, SQL & Cloud Deployment',
      '200+ Remote Software Engineering Interview Questions & Solutions',
      'Instant Google Drive Folder Delivery',
    ],
    deliveryTime: '5 Min Instant PDF Delivery',
    warrantyText: 'Lifetime Google Drive Access',
  },
  {
    id: 'prod-18',
    slug: 'trending-github-repo-collection',
    name: 'Trending GitHub Repo Collection — 50+ Production SaaS & UI Starters',
    category: 'github-repos',
    categoryLabel: 'Trending GitHub Repos',
    validity: 'Lifetime Repo Vault + Commercial License',
    priceBdt: 299,
    originalPriceBdt: 2500,
    officialUsdLabel: '$199+ Boilerplate Value',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '50+ Curated GitHub Repos · SaaS Ready',
    soldCountLabel: '1,180+ Sold',
    bannerSubtitle: 'Next.js SaaS, Admin Dashboards & UI Kits',
    shortDescription:
      'Get instant access to 50+ organized, production-ready GitHub repositories including SaaS boilerplates, E-Commerce starters, and Admin Dashboards.',
    fullDescription:
      'Save ratusan hours of setup! This curated Trending GitHub Repo Collection gives you 50+ ready-to-deploy full-stack codebases with authentication, billing, modern Tailwind/shadcn UI, and step-by-step deployment documentation.',
    features: [
      '50+ Full-Stack SaaS Boilerplates, E-Commerce & Agency Starter Repos',
      'Built with Next.js, React, TypeScript, Tailwind CSS, Prisma & Supabase',
      'Includes Multi-Tenant Admin Dashboards, CRM & Landing Page Templates',
      '100% Clean Source Code with Commercial Client Project Rights',
    ],
    deliveryTime: '5–10 Min Instant Repo Vault Access',
    warrantyText: 'Lifetime Repo Access & Monthly Updates',
  },
  {
    id: 'prod-19',
    slug: 'ai-agents-github-repo-vault',
    name: 'Autonomous AI Agents, RAG & LLM Apps GitHub Repo Vault (30+ Repos)',
    category: 'github-repos',
    categoryLabel: 'Trending GitHub Repos',
    validity: 'Lifetime Codebase Access + Setup Docs',
    priceBdt: 349,
    originalPriceBdt: 2800,
    officialUsdLabel: '$249+ AI Engineering Value',
    inStock: false,
    stockQuantity: 0,
    isHeroFeatured: false,
    kickerTag: '30+ AI Agent & RAG GitHub Repos',
    soldCountLabel: '740+ Sold',
    bannerSubtitle: 'Multi-Agent Workflows, PDF Chat & Voice AI',
    shortDescription:
      '30+ clone-and-deploy AI repositories for Multi-Agent systems, Custom PDF RAG Chatbots, Voice Assistants, and WhatsApp AI Bots.',
    fullDescription:
      'Build and sell high-ticket AI automation solutions to clients. Includes complete source code for LangGraph/CrewAI agents, vector database RAG pipelines, and real-time voice bots.',
    features: [
      '30+ Production AI Repositories (PDF RAG, Multi-Agent, WhatsApp & Voice Bots)',
      'Supports Gemini, OpenAI, Claude & Open-Source Ollama Models',
      'Docker Compose & 1-Click Vercel / Railway Deployment Configs Included',
      'Lifetime Access with Step-by-Step Documentation',
    ],
    deliveryTime: '5–10 Min Instant Repo Delivery',
    warrantyText: 'Lifetime Repo Vault & Free Updates',
  },
];

// Zero dummy orders in Admin Dashboard — only real customer orders appear
export const INITIAL_ORDERS: OrderRecord[] = [];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'পেমেন্ট করার কতক্ষণ পর আমি সাবস্ক্রিপশন, কোর্স বা গিটহাব রিপো অ্যাক্সেস পাবো?',
    answer:
      'বিকাশ বা নগদে পেমেন্ট করে অর্ডার ফর্মে আপনার নাম, ইমেইল ও Transaction ID (TrxID) সাবমিট করার মাত্র ৫ থেকে ১৫ মিনিটের মধ্যে আপনার দেওয়া Gmail এবং WhatsApp-এ সরাসরি অ্যাক্সেস ও গুগল ড্রাইভ লিংক পৌঁছে যাবে।',
  },
  {
    id: 'faq-2',
    question: 'অর্ডার করার জন্য কি রেজিস্ট্রেশন বা অ্যাকাউন্ট খোলা লাগে?',
    answer:
      'আলাদা কোনো পাসওয়ার্ড অ্যাকাউন্ট খোলার ঝামেলা নেই। প্রতিটি প্রোডাক্ট পেজেই আমাদের "Customer Registration & Payment" সেকশন রয়েছে—সেখানে আপনার নাম, ডেলিভারি Gmail এবং WhatsApp নম্বর দিলেই আপনার নামে অর্ডার রেজিস্টার ও অ্যাক্টিভ হয়ে যাবে।',
  },
  {
    id: 'faq-3',
    question: 'বিকাশ বা নগদে কীভাবে পেমেন্ট করবো?',
    answer:
      'প্রোডাক্ট পেজের পেমেন্ট সেকশন থেকে bKash অথবা Nagad সিলেক্ট করুন। আমাদের অফিসিয়াল বিকাশ পারসোনাল নম্বর (01923759961) কপি করে Send Money করুন এবং আপনার ওয়ালেট নম্বর, WhatsApp নম্বর ও TrxID দিয়ে অর্ডার কনফার্ম করুন। সাথে সাথে অ্যাডমিন প্যানেল থেকে আপনার WhatsApp ও Gmail-এ প্রোডাক্ট সার্ভ করে দেওয়া হবে।',
  },
  {
    id: 'faq-4',
    question: 'সাবস্ক্রিপশন বা টুলসের কি কোনো ওয়ারেন্টি আছে?',
    answer:
      'হ্যাঁ! আমাদের সকল প্রোডাক্ট ও সাবস্ক্রিপশনে থাকছে ১০০% ফুল ভ্যালিডিটি রিপ্লেসমেন্ট গ্যারান্টি এবং আমাদের ২৪/৭ সরাসরি WhatsApp কাস্টমার সাপোর্ট।',
  },
];

export interface CustomerReview {
  id: string;
  name: string;
  role: string;
  city: string;
  purchasedItem: string;
  quote: string;
  initials: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'Tanvir Rahman',
    role: 'Full-Stack Developer',
    city: 'Dhaka',
    purchasedItem: 'Lovable 12M Plan & Trending GitHub Repos',
    quote:
      'বিকাশে পেমেন্ট করার ৮ মিনিটের মধ্যে আমার নিজের জিমেইলে Lovable প্রো এবং ৫০+ গিটহাব রিপো অ্যাক্সেস পেয়েছি। সাপোর্ট সত্যিই অসাধারণ!',
    initials: 'TR',
  },
  {
    id: 'rev-2',
    name: 'Sabrina Islam',
    role: 'Content Creator',
    city: 'Chittagong',
    purchasedItem: 'CapCut Pro 1 Year & ElevenLabs',
    quote:
      'CapCut Pro পিসি এবং মোবাইল দুই জায়গাতেই একসাথে চলছে। আন্তর্জাতিক কার্ড ছাড়াই নগদে পেমেন্ট করে অফিসিয়াল সাবস্ক্রিপশন পেয়ে খুব উপকার হয়েছে।',
    initials: 'SI',
  },
  {
    id: 'rev-3',
    name: 'Mehedi Hasan',
    role: 'AI Agency Founder',
    city: 'Sylhet',
    purchasedItem: 'Gemini AI Pro (18M + 5TB)',
    quote:
      'মাত্র ৩৯৯ টাকায় ১৮ মাসের Gemini 2.5 Pro আর ৫ টেরাবাইট Google One স্টোরেজ আমার পার্সোনাল মেইলে অ্যাক্টিভ হয়েছে। ১০০% রিকমেন্ডেড!',
    initials: 'MH',
  },
  {
    id: 'rev-4',
    name: 'Farhana Yeasmin',
    role: 'Freelance Designer',
    city: 'Rajshahi',
    purchasedItem: 'AI Champions 9-in-1 Course Bundle',
    quote:
      'AI চ্যাম্পিয়নস ৯-ইন-১ কোর্স বান্ডেল এবং ১০,০০০ প্রম্পট ইবুকগুলো এক কথায় অসাধারণ। পেমেন্ট করার সাথে সাথেই গুগল ড্রাইভ লিংক পেয়েছি।',
    initials: 'FY',
  },
];

export function buildWhatsAppOrderUrl(
  whatsappNumber: string,
  brandName: string,
  productName: string,
  validity: string,
  priceBdt: number,
  orderDetails?: {
    orderId?: string;
    paymentMethod?: 'bkash' | 'nagad';
    trxId?: string;
    senderNumber?: string;
    customerName?: string;
    customerEmail?: string;
  }
): string {
  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '');
  let message = `হ্যালো ${brandName},\nআমি অর্ডার করতে চাই:\n• Product: ${productName}\n• Package: ${validity}\n• Price: ৳${priceBdt}`;

  if (orderDetails?.orderId) {
    message += `\n\n--- Registration & Payment Info ---\n• Order ID: ${orderDetails.orderId}`;
    if (orderDetails.customerName) {
      message += `\n• Name: ${orderDetails.customerName}`;
    }
    message += `\n• Method: ${orderDetails.paymentMethod?.toUpperCase()}\n• Sender: ${orderDetails.senderNumber}\n• TrxID: ${orderDetails.trxId}\n• Delivery Email: ${orderDetails.customerEmail}\n\nঅনুগ্রহ করে আমার অর্ডারটি ভেরিফাই করে দ্রুত অ্যাক্টিভ করে দিন।`;
  } else {
    message += `\n\nবিকাশ/নগদ পেমেন্ট ও ইনস্ট্যান্ট ডেলিভারির বিস্তারিত জানাবেন।`;
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildAdminServeWhatsAppUrl(
  order: OrderRecord,
  storeConfig: StoreConfig,
  customDeliveryMessage?: string
): string {
  const cleanCustomerPhone = order.customerPhone.replace(/[^0-9]/g, '');
  const intlPhone = cleanCustomerPhone.startsWith('88')
    ? cleanCustomerPhone
    : `88${cleanCustomerPhone}`;

  const deliveryDetails =
    customDeliveryMessage && customDeliveryMessage.trim().length > 0
      ? customDeliveryMessage.trim()
      : order.activationNote && order.activationNote.trim().length > 0
      ? order.activationNote.trim()
      : 'আপনার প্রোডাক্ট অ্যাক্সেস ও বিস্তারিত তথ্য নিচে দেওয়া হলো / আপনার ইমেইলে পাঠানো হয়েছে।';

  const receiverWallet =
    order.paymentMethod === 'bkash'
      ? `${storeConfig.bkashNumber} (বিকাশ পারসোনাল)`
      : `${storeConfig.nagadNumber} (নগদ পারসোনাল)`;

  const message =
    `🎉 *অভিনন্দন ${order.customerName || 'সম্মানিত গ্রাহক'}!*\n` +
    `আপনার *${storeConfig.brandName}* অর্ডারটি সফলভাবে ভেরিফাই ও ডেলিভারি (Serve) করা হয়েছে।\n\n` +
    `📦 *অর্ডার ও প্রোডাক্ট তথ্য:*\n` +
    `• Order ID: ${order.orderId}\n` +
    `• Product: ${order.productName}\n` +
    `• Plan/Validity: ${order.validity}\n` +
    `• Paid Amount: ৳${order.amountBdt} (${order.paymentMethod.toUpperCase()} Send Money → ${receiverWallet})\n` +
    `• Sender Number: ${order.senderWalletNumber}\n` +
    `• Verified TrxID: ${order.trxId}\n` +
    `• Delivery Email: ${order.customerEmail}\n\n` +
    `🔑 *আপনার প্রোডাক্ট অ্যাক্সেস / ডেলিভারি ডিটেইলস:*\n` +
    `${deliveryDetails}\n\n` +
    `🛡️ *ওয়ারেন্টি ও সাপোর্ট:* আপনার সাবস্ক্রিপশন/প্রোডাক্টে ফুল ওয়ারেন্টি রয়েছে। যেকোনো প্রয়োজনে এই WhatsApp-এ মেসেজ দিন।\n` +
    `ধন্যবাদান্তে,\n*${storeConfig.brandName} Team*`;

  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(message)}`;
}

