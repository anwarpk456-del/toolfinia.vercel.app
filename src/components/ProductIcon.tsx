import React from 'react';
import {
  Sparkles,
  Video,
  Heart,
  MessageSquareCode,
  Scissors,
  Terminal,
  Cpu,
  Shield,
  LayoutGrid,
  AudioWaveform,
  Camera,
  Framer,
  GraduationCap,
  BookOpen,
  GitBranch,
  Bot,
  PlayCircle,
  FileText,
} from 'lucide-react';
import { Product } from '../types';

interface ProductIconProps {
  slug: string;
  className?: string;
}

export const ProductIcon: React.FC<ProductIconProps> = ({ slug, className = 'w-8 h-8' }) => {
  switch (slug) {
    case 'gemini-ai-pro':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="geminiGradIcon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1BA1E3" />
              <stop offset="35%" stopColor="#5B7BF5" />
              <stop offset="70%" stopColor="#9C66F7" />
              <stop offset="100%" stopColor="#DE5186" />
            </linearGradient>
          </defs>
          <path
            d="M14 0C14 7.732 7.732 14 0 14C7.732 14 14 20.268 14 28C14 20.268 20.268 14 28 14C20.268 14 14 7.732 14 0Z"
            fill="url(#geminiGradIcon)"
          />
        </svg>
      );
    case 'muse-ai':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 flex items-center justify-center text-white shadow-sm">
          <Video className="w-5 h-5" />
        </div>
      );
    case 'lovable-pro-lite':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-rose-500 via-pink-500 to-orange-400 flex items-center justify-center text-white shadow-sm">
          <Heart className="w-5 h-5 fill-current" />
        </div>
      );
    case 'chatgpt-plus-owner':
      return (
        <div className="w-full h-full rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
          <Sparkles className="w-5 h-5" />
        </div>
      );
    case 'capcut-pro':
      return (
        <div className="w-full h-full rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
          <Scissors className="w-5 h-5" />
        </div>
      );
    case 'codex-api':
      return (
        <div className="w-full h-full rounded-xl bg-slate-700 flex items-center justify-center text-white shadow-sm">
          <Terminal className="w-5 h-5" />
        </div>
      );
    case 'claude-api':
      return (
        <div className="w-full h-full rounded-xl bg-[#D97757] flex items-center justify-center text-white shadow-sm">
          <Cpu className="w-5 h-5" />
        </div>
      );
    case 'notion-pro':
      return (
        <div className="w-full h-full rounded-xl bg-slate-900 flex items-center justify-center text-white font-display font-bold text-base shadow-sm">
          N
        </div>
      );
    case 'vpn-bundle':
      return (
        <div className="w-full h-full rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
          <Shield className="w-5 h-5" />
        </div>
      );
    case 'wordwall-pro':
      return (
        <div className="w-full h-full rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-sm">
          <LayoutGrid className="w-5 h-5" />
        </div>
      );
    case 'elevenlabs':
      return (
        <div className="w-full h-full rounded-xl bg-zinc-900 flex items-center justify-center text-white shadow-sm">
          <AudioWaveform className="w-5 h-5" />
        </div>
      );
    case 'zoom-pro':
      return (
        <div className="w-full h-full rounded-xl bg-[#2D8CFF] flex items-center justify-center text-white shadow-sm">
          <Camera className="w-5 h-5" />
        </div>
      );
    case 'framer-pro':
      return (
        <div className="w-full h-full rounded-xl bg-black flex items-center justify-center text-white shadow-sm">
          <Framer className="w-5 h-5" />
        </div>
      );
    case 'ai-fullstack-course':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-white shadow-sm">
          <GraduationCap className="w-5 h-5" />
        </div>
      );
    case 'ai-video-monetization-course':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-fuchsia-600 via-pink-600 to-rose-500 flex items-center justify-center text-white shadow-sm">
          <PlayCircle className="w-5 h-5" />
        </div>
      );
    case 'ai-freelancing-ebook-bundle':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 flex items-center justify-center text-white shadow-sm">
          <BookOpen className="w-5 h-5" />
        </div>
      );
    case 'fullstack-architecture-pdf-vault':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-cyan-600 via-sky-600 to-blue-700 flex items-center justify-center text-white shadow-sm">
          <FileText className="w-5 h-5" />
        </div>
      );
    case 'trending-github-repo-collection':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-slate-800 via-violet-900 to-indigo-900 flex items-center justify-center text-white shadow-sm border border-white/20">
          <GitBranch className="w-5 h-5 text-emerald-300" />
        </div>
      );
    case 'ai-agents-github-repo-vault':
      return (
        <div className="w-full h-full rounded-xl bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800 flex items-center justify-center text-white shadow-sm">
          <Bot className="w-5 h-5 text-sky-200" />
        </div>
      );
    default:
      return (
        <div className="w-full h-full rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-sm">
          <MessageSquareCode className="w-5 h-5" />
        </div>
      );
  }
};

const BANNER_THEMES: Record<
  string,
  { bg: string; glow: string; accentText: string; badgeText: string }
> = {
  'gemini-ai-pro': {
    bg: 'from-[#0B1026] via-[#1B1445] to-[#2B124C]',
    glow: 'bg-sky-500/30',
    accentText: 'text-sky-300',
    badgeText: '18M + 5TB Cloud',
  },
  'muse-ai': {
    bg: 'from-[#180B2E] via-[#311052] to-[#4A1259]',
    glow: 'bg-fuchsia-500/30',
    accentText: 'text-fuchsia-300',
    badgeText: 'AI Video Studio',
  },
  'lovable-pro-lite': {
    bg: 'from-[#280C1E] via-[#3F122B] to-[#4B1D1B]',
    glow: 'bg-rose-500/30',
    accentText: 'text-rose-300',
    badgeText: '12M + 300 Credits',
  },
  'chatgpt-plus-owner': {
    bg: 'from-[#06221C] via-[#0A332A] to-[#0D2136]',
    glow: 'bg-emerald-500/30',
    accentText: 'text-emerald-300',
    badgeText: 'Private Owner Mail',
  },
  'capcut-pro': {
    bg: 'from-[#090D16] via-[#151D30] to-[#1E1438]',
    glow: 'bg-cyan-500/25',
    accentText: 'text-cyan-300',
    badgeText: '4K 60fps Pro Suite',
  },
  'codex-api': {
    bg: 'from-[#111827] via-[#1F2937] to-[#0F172A]',
    glow: 'bg-slate-400/20',
    accentText: 'text-slate-300',
    badgeText: 'IDE Code Engine',
  },
  'claude-api': {
    bg: 'from-[#23140E] via-[#381F15] to-[#1E162B]',
    glow: 'bg-orange-500/25',
    accentText: 'text-orange-300',
    badgeText: '200K Token API',
  },
  'notion-pro': {
    bg: 'from-[#0F1319] via-[#1C2331] to-[#261D3A]',
    glow: 'bg-indigo-400/25',
    accentText: 'text-indigo-200',
    badgeText: 'Unlimited Notion AI',
  },
  'vpn-bundle': {
    bg: 'from-[#071936] via-[#0D2854] to-[#111A3A]',
    glow: 'bg-blue-500/30',
    accentText: 'text-blue-300',
    badgeText: 'Encrypted Global IP',
  },
  'wordwall-pro': {
    bg: 'from-[#082236] via-[#0D3554] to-[#162142]',
    glow: 'bg-sky-400/30',
    accentText: 'text-sky-300',
    badgeText: '30+ Pro Game Modes',
  },
  'elevenlabs': {
    bg: 'from-[#121218] via-[#231D33] to-[#14232E]',
    glow: 'bg-violet-500/25',
    accentText: 'text-violet-300',
    badgeText: 'AI Voice Cloning',
  },
  'zoom-pro': {
    bg: 'from-[#071D3B] via-[#0E2F5E] to-[#181B42]',
    glow: 'bg-blue-400/30',
    accentText: 'text-blue-200',
    badgeText: '300 Hosts · 30 Hrs',
  },
  'framer-pro': {
    bg: 'from-[#08080C] via-[#16132E] to-[#0E243D]',
    glow: 'bg-indigo-500/30',
    accentText: 'text-indigo-300',
    badgeText: 'Custom Domain + CMS',
  },
  'ai-fullstack-course': {
    bg: 'from-[#2A1205] via-[#451A03] to-[#3B0764]',
    glow: 'bg-amber-500/30',
    accentText: 'text-amber-300',
    badgeText: 'Masterclass Course · 45+ Videos',
  },
  'ai-video-monetization-course': {
    bg: 'from-[#2E0722] via-[#4A044E] to-[#1E1B4B]',
    glow: 'bg-pink-500/30',
    accentText: 'text-pink-300',
    badgeText: 'Video Bootcamp · 35+ Modules',
  },
  'ai-freelancing-ebook-bundle': {
    bg: 'from-[#042F2E] via-[#064E3B] to-[#0F172A]',
    glow: 'bg-emerald-500/30',
    accentText: 'text-emerald-300',
    badgeText: '12 PDF Books + 10K Prompts',
  },
  'fullstack-architecture-pdf-vault': {
    bg: 'from-[#082F49] via-[#0C4A6E] to-[#1E1B4B]',
    glow: 'bg-cyan-500/30',
    accentText: 'text-cyan-300',
    badgeText: '15 Developer PDF Books',
  },
  'trending-github-repo-collection': {
    bg: 'from-[#090D16] via-[#1E1B4B] to-[#064E3B]',
    glow: 'bg-emerald-400/30',
    accentText: 'text-emerald-300',
    badgeText: '50+ Trending GitHub Repos',
  },
  'ai-agents-github-repo-vault': {
    bg: 'from-[#170F2E] via-[#2E1065] to-[#0F172A]',
    glow: 'bg-violet-500/35',
    accentText: 'text-violet-300',
    badgeText: '30+ AI Agent GitHub Repos',
  },
};

export const ProductVisualBanner: React.FC<{ product: Product; compact?: boolean }> = ({
  product,
  compact = false,
}) => {
  if (product.imageUrl) {
    const isPortraitPoster =
      product.slug === 'claude-api' ||
      product.slug === 'gemini-ai-pro' ||
      product.slug === 'muse-ai' ||
      product.imageUrl.includes('47nhk747nhk747nh') ||
      product.imageUrl.includes('FB_IMG_1795347632736') ||
      product.imageUrl.includes('99e08211991baf538afacae2') ||
      product.imageUrl.includes('3a608211801d7dbfa9dfd223');

    if (isPortraitPoster && !compact) {
      return (
        <div
          className={`relative overflow-hidden ${
            product.slug === 'claude-api'
              ? 'bg-[#0B0603]'
              : product.slug === 'muse-ai'
              ? 'bg-[#050A24]'
              : 'bg-[#060B22]'
          } w-full select-none`}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-auto block"
            loading="lazy"
          />
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden bg-slate-950 ${
          compact ? 'aspect-[16/9]' : 'aspect-[16/9]'
        } w-full select-none`}
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className={`w-full h-full object-cover ${
            isPortraitPoster ? 'object-top' : 'object-center'
          } block`}
          loading="lazy"
        />
      </div>
    );
  }

  const theme = BANNER_THEMES[product.slug] || BANNER_THEMES['gemini-ai-pro'];
  const savingsPct = Math.round(
    ((product.originalPriceBdt - product.priceBdt) / product.originalPriceBdt) * 100
  );

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${theme.bg} ${
        compact ? 'h-36' : 'h-48'
      } w-full p-5 flex flex-col justify-between select-none group`}
    >
      {/* Architectural Grid & Ambient Radial Glow */}
      <div className="absolute inset-0 hero-grid-pattern opacity-40 pointer-events-none" />
      <div
        className={`absolute -right-8 -top-8 w-40 h-40 rounded-full blur-2xl ${theme.glow} pointer-events-none transition-transform duration-500 group-hover:scale-125`}
      />
      <div
        className={`absolute -left-10 -bottom-10 w-36 h-36 rounded-full blur-2xl ${theme.glow} pointer-events-none`}
      />

      {/* Decorative Geometric Vector Lines */}
      <svg
        viewBox="0 0 200 100"
        className="absolute right-0 bottom-0 w-48 h-28 opacity-15 pointer-events-none"
        fill="none"
      >
        <circle cx="155" cy="55" r="42" stroke="white" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="155" cy="55" r="26" stroke="white" strokeWidth="1" />
        <path d="M90 95 L155 55 L195 20" stroke="white" strokeWidth="1.2" />
      </svg>

      {/* Top Row: Category & Savings */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-xs">
        <span className={`font-semibold tracking-wide ${theme.accentText}`}>
          {theme.badgeText}
        </span>
        <span className="font-mono-tabular font-bold text-white/95 bg-white/10 backdrop-blur-xs px-2.5 py-0.5 rounded-lg border border-white/15">
          Save {savingsPct}%
        </span>
      </div>

      {/* Bottom Row: Floating 3D-style Icon Pedestal + Visual Subtitle */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-13 h-13 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-2.5 flex items-center justify-center shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-300">
            <ProductIcon slug={product.slug} className="w-8 h-8" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-white/70 truncate">
              Regular Value: {product.officialUsdLabel}
            </div>
            <div className="font-display font-bold text-white text-sm sm:text-base truncate mt-0.5">
              {product.bannerSubtitle}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BkashBadge: React.FC<{ className?: string }> = ({ className = 'h-6' }) => (
  <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
    <img
      src="/assets/aistudio/images__17__79f484bb.png"
      alt="bKash"
      className="h-full w-auto object-contain mix-blend-multiply select-none"
      loading="lazy"
    />
  </span>
);

export const NagadBadge: React.FC<{ className?: string }> = ({ className = 'h-6' }) => (
  <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
    <img
      src="/assets/aistudio/images__18__109ecf70.png"
      alt="Nagad"
      className="h-full w-auto object-contain mix-blend-multiply select-none"
      loading="lazy"
    />
  </span>
);
