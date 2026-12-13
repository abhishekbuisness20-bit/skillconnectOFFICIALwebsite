import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  Code2,
  Compass,
  Cpu,
  Film,
  Megaphone,
  Palette,
  PenTool,
  Users,
} from 'lucide-react';
import { MARKETPLACE_CATEGORIES } from '../data/websiteContent';

interface SkillMarketplaceSectionProps {
  onRequestSpecialist: (category: string) => void;
  onRegisterInCategory: (category: string) => void;
}

interface CategoryDetail {
  name: (typeof MARKETPLACE_CATEGORIES)[number];
  summary: string;
  deliverables: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const CATEGORY_CATALOG: CategoryDetail[] = [
  {
    name: 'Graphic Design',
    summary: 'Brand identity systems, UI assets, social campaign visuals, and print collateral.',
    deliverables: ['Logo & Brand Guidelines', 'Pitch Decks & Collateral', 'UI / Visual Systems'],
    icon: Palette,
  },
  {
    name: 'Website Development',
    summary: 'Responsive business websites, React & Next.js web applications, and landing pages.',
    deliverables: ['Custom Web Apps', 'E-Commerce & Portals', 'Performance & SEO Setup'],
    icon: Code2,
  },
  {
    name: 'Video Editing',
    summary: 'Commercial reels, product explainers, documentary edits, and motion graphics.',
    deliverables: ['Product & Launch Films', 'Short-Form Reels', 'Color & Motion Graphics'],
    icon: Film,
  },
  {
    name: 'Digital Marketing',
    summary: 'Search engine optimization, performance campaigns, analytics, and growth strategy.',
    deliverables: ['SEO & Search Growth', 'Paid Campaign Audits', 'Conversion Funnels'],
    icon: Megaphone,
  },
  {
    name: 'Content Creation',
    summary: 'Technical writing, editorial copywriting, brand storytelling, and social scripts.',
    deliverables: ['Website & Brand Copy', 'Technical Documentation', 'Editorial Campaigns'],
    icon: PenTool,
  },
  {
    name: 'Photography',
    summary: 'Product shoots, corporate portraits, architectural spaces, and event documentation.',
    deliverables: ['Commercial Product Shoots', 'Executive & Team Portraits', 'Event Coverage'],
    icon: Camera,
  },
  {
    name: 'Software & Technology',
    summary: 'Full-stack engineering, API integrations, cloud backends, and QA automation.',
    deliverables: ['Full-Stack Systems', 'Cloud & Database APIs', 'Code & Security Audits'],
    icon: Cpu,
  },
  {
    name: 'Business & Professional Services',
    summary: 'Operations consulting, financial modeling, research analysis, and project advisory.',
    deliverables: ['Strategy & Operations', 'Market Research Briefs', 'Advisory & Audits'],
    icon: Briefcase,
  },
];

const TRANSPARENT_DELIVERY_PILLARS = [
  {
    index: '01',
    title: 'Peer-to-Peer Skill Exchange & Barter',
    description:
      'Exchange verified expertise directly with fellow Indian specialists through structured reciprocal skill sessions without unnecessary middlemen.',
    icon: Users,
    accent: 'text-[#08C8F0]',
  },
  {
    index: '02',
    title: 'Verified Skill Badges & Portfolios',
    description:
      'Every provider profile is anchored in inspectable project deliverables, live demonstrations, and verification checks rather than unverified claims.',
    icon: Award,
    accent: 'text-[#27D879]',
  },
  {
    index: '03',
    title: 'Direct One-to-One Mentorship & Advisory',
    description:
      'Connect directly with experienced practitioners for focused portfolio reviews, architecture guidance, and structured career or business advisory.',
    icon: Compass,
    accent: 'text-[#08C8F0]',
  },
  {
    index: '04',
    title: 'Freelance & Skilled Service Matching',
    description:
      'Match verified Indian freelancers and independent studios directly with customers and companies based on concrete project scope and capabilities.',
    icon: Briefcase,
    accent: 'text-[#27D879]',
  },
];

export const SkillMarketplaceSection: React.FC<SkillMarketplaceSectionProps> = ({
  onRequestSpecialist,
  onRegisterInCategory,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORY_CATALOG[0].name);
  const activeItem =
    CATEGORY_CATALOG.find((item) => item.name === selectedCategory) || CATEGORY_CATALOG[0];

  return (
    <div className="border-t border-white/5">
      {/* Section 5: Skill Marketplace & Service Categories */}
      <section
        id="skill-marketplace"
        aria-labelledby="marketplace-categories-heading"
        className="py-20 relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#08C8F0] mb-2">
              Skill Marketplace &amp; Service Categories
            </div>
            <h2
              id="marketplace-categories-heading"
              className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]"
            >
              Explore Core Skill Categories Across India
            </h2>
            <p className="text-base text-slate-300 mt-4 leading-relaxed">
              Select a category below to inspect typical project deliverables, request a verified specialist, or pre-register your skills for our 1 January 2027 marketplace launch.
            </p>
          </div>

          {/* 8 Core Categories Interactive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORY_CATALOG.map((cat) => {
              const Icon = cat.icon;
              const isSelected = cat.name === selectedCategory;
              return (
                <button
                  key={cat.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`text-left p-5 rounded-2xl transition-all duration-200 cursor-pointer flex flex-col justify-between border ${
                    isSelected
                      ? 'bg-[#071426] border-[#08C8F0]/70 shadow-[0_0_24px_rgba(8,200,240,0.18)]'
                      : 'glass-card border-white/10 hover:border-[#08C8F0]/40'
                  }`}
                >
                  <div>
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${
                        isSelected
                          ? 'bg-[#08C8F0]/15 border-[#08C8F0]/50 text-[#08C8F0]'
                          : 'bg-[#071426] border-white/10 text-slate-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-white tracking-tight mb-2">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {cat.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold">
                    <span className={isSelected ? 'text-[#27D879]' : 'text-[#08C8F0]'}>
                      {isSelected ? 'Selected Category' : 'Explore Category'}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected ? 'text-[#27D879] translate-x-0.5' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Category Detail & Direct Action Bar */}
          <div className="mt-8 glass-card rounded-2xl p-6 sm:p-7 border border-[#08C8F0]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[#27D879]">
                Selected Marketplace Track · {activeItem.name}
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                {activeItem.name} Specialists on SkillConnect
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeItem.summary} Typical verified deliverables include:{' '}
                <strong className="text-white">{activeItem.deliverables.join(' · ')}</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onRequestSpecialist(activeItem.name)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-[#071426] bg-gradient-to-r from-[#08C8F0] to-[#27D879] hover:brightness-110 transition-all shadow-[0_0_20px_rgba(8,200,240,0.28)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Request a Specialist</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onRegisterInCategory(activeItem.name)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider text-white bg-[#071426] border border-white/15 hover:border-[#08C8F0]/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                Register in {activeItem.name}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Transparent Skill Delivery */}
      <section
        id="transparent-skill-delivery"
        aria-labelledby="transparent-delivery-heading"
        className="py-20 relative border-t border-white/5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#27D879] mb-2">
              Transparent Skill Delivery
            </div>
            <h2
              id="transparent-delivery-heading"
              className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]"
            >
              Four Transparent Ways SkillConnect Delivers Verified Value
            </h2>
            <p className="text-base text-slate-300 mt-4 leading-relaxed">
              Every interaction is structured around verifiable skill proof, fair exchange, and direct communication between Indian professionals and clients.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRANSPARENT_DELIVERY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="glass-card rounded-2xl p-6 border border-white/10 hover:border-[#08C8F0]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-10 h-10 rounded-xl bg-[#071426] border border-white/10 flex items-center justify-center">
                        <Icon className={`w-5 h-5 ${pillar.accent}`} aria-hidden="true" />
                      </div>
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        {pillar.index}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white tracking-tight leading-snug mb-2.5">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
