import React, { useState } from 'react';
import {
  Code2,
  Palette,
  Play,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  heroCreatorImg,
  POPULAR_SEARCH_TAGS,
} from '../data/marketplaceData';
import { AnimatedSkillConnectLogo } from './AnimatedSkillConnectLogo';

interface HeroSectionProps {
  onSearchSubmit: (query: string) => void;
  onSelectPopularTag: (tag: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchSubmit,
  onSelectPopularTag,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(heroSearch.trim());
  };

  return (
    <section
      aria-labelledby="hero-marketplace-heading"
      className="sc-hero-surface relative overflow-hidden border-b border-emerald-100/80"
    >
      {/* Soft ambient green light accents */}
      <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#00A859]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-emerald-300/15 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Signature Logo Crest, Headline, Supporting Text, Prominent Search Bar & Popular Tags */}
          <div className="lg:col-span-6 space-y-5 relative z-10">
            <AnimatedSkillConnectLogo mode="hero-crest" />

            <h1
              id="hero-marketplace-heading"
              className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]"
            >
              Find the Perfect{' '}
              <span className="text-[#00A859]">Service</span> for Any Task
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              From design to development, find skilled Indian professionals and verified service providers on SkillConnect.
            </p>

            {/* Prominent Service Search Bar */}
            <form
              onSubmit={handleSubmit}
              role="search"
              aria-label="Hero service search"
              className="w-full max-w-xl"
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 bg-white rounded-2xl sm:rounded-full p-2 sm:p-1.5 border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.08)] focus-within:border-[#00A859] focus-within:ring-2 focus-within:ring-[#00A859]/15 transition-all">
                <div className="flex items-center flex-1 pl-3 pr-2 py-1.5 sm:py-0">
                  <Search
                    className="w-5 h-5 text-slate-400 mr-2.5 shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="What service are you looking for?"
                    aria-label="What service are you looking for?"
                    className="w-full bg-transparent text-sm sm:text-[15px] text-slate-900 placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="sc-btn-primary shrink-0 px-7 py-3 rounded-xl sm:rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Popular Search Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-700 mr-1">Popular:</span>
              {POPULAR_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectPopularTag(tag)}
                  className="px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-[#00A859] border border-slate-200 hover:border-[#00A859] text-xs font-semibold text-slate-700 hover:text-white transition-colors shadow-xs cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Subtle Official Verification Trust Line */}
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <ShieldCheck className="w-4 h-4 text-[#00A859]" aria-hidden="true" />
                Verified Indian Talent
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>Transparent INR Pricing</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>App Launch: <strong className="text-slate-800">1 January 2027</strong></span>
            </div>
          </div>

          {/* Right Column: Clean Professional Visual Illustration + Floating Skill Cards */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-xl">
              {/* Soft green glow halo behind portrait */}
              <div className="absolute inset-6 rounded-3xl bg-gradient-to-tr from-[#00A859]/20 via-emerald-200/30 to-white/40 blur-2xl -z-10" />

              <div className="relative rounded-3xl overflow-hidden border border-emerald-200/70 bg-[#eef9f2] shadow-[0_20px_50px_-15px_rgba(15,23,42,0.14)] aspect-[4/3]">
                {!imgFailed ? (
                  <img
                    src={heroCreatorImg}
                    alt="Skilled Indian professional ready to deliver digital and creative services on SkillConnect"
                    className="w-full h-full object-cover object-center"
                    loading="eager"
                    fetchPriority="high"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-emerald-50">
                    <ShieldCheck className="w-12 h-12 text-[#00A859] mb-3" />
                    <p className="text-sm font-bold text-slate-900">
                      SkillConnect Verified Indian Professionals
                    </p>
                  </div>
                )}

                {/* Tasteful Floating Skill Icon Cards positioned in the left studio negative space */}
                <div className="hidden sm:flex flex-col gap-3 absolute left-5 top-6 z-10 sc-float-gentle">
                  <div className="w-12 h-12 rounded-2xl bg-white/95 shadow-lg border border-slate-100 flex items-center justify-center text-sky-600 -rotate-6">
                    <Code2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-white/95 shadow-lg border border-slate-100 flex items-center justify-center text-amber-500 translate-x-4 rotate-3">
                    <Palette className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-white/95 shadow-lg border border-slate-100 flex items-center justify-center text-[#00A859] -rotate-3">
                    <TrendingUp className="w-6 h-6" aria-hidden="true" />
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute left-5 bottom-5 bg-white/95 px-3.5 py-2.5 rounded-2xl shadow-lg border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-rose-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 leading-tight">
                      12 Service Categories
                    </p>
                    <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                      Starting from ₹399
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
