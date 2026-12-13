import React from 'react';
import { PageView } from '../types';
import { BRAND_CONFIG } from '../data/websiteContent';
import {
  ALL_OFFICIAL_SOCIAL_LINKS,
  COMMUNITY_LINKS,
  OFFICIAL_URLS,
} from '../data/socialLinks';
import { useCMS } from '../context/CMSContext';
import { getViewPath, handleSpaLinkClick } from '../utils/seoRouting';
import {
  Terminal,
  Lock,
  Calendar,
  UserPlus,
  Mail,
  ArrowUpRight,
} from 'lucide-react';
import {
  InstagramBrandIcon,
  SocialBrandIcon,
  TelegramIcon,
  WhatsAppIcon,
} from './SocialIcons';

interface FooterProps {
  onNavigate: (view: PageView, explicitPath?: string) => void;
  onOpenExportGuide: () => void;
  onOpenFounderLogin?: () => void;
  onOpenBecomeSeller?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenExportGuide,
  onOpenFounderLogin,
  onOpenBecomeSeller,
}) => {
  const { activeConfig, isFounderAuthorized } = useCMS();

  return (
    <footer className="border-t border-slate-200 bg-slate-50/92 pt-14 pb-10 relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80">
          {/* Col 1: Original SkillConnect Brand, Description, Official Social Icons & Official Email */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href={getViewPath('home')}
              onClick={(e) => handleSpaLinkClick(e, 'home', onNavigate)}
              className="inline-flex items-center gap-2.5 group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#00A859] p-1 shadow-sm flex items-center justify-center overflow-hidden">
                <img
                  src={BRAND_CONFIG.logoPath}
                  alt="SkillConnect Logo - Connecting Customers and Skilled Service Providers Across India"
                  className="w-full h-full object-cover rounded-lg"
                  width="36"
                  height="36"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-xl font-extrabold text-[#00A859] tracking-tight">
                SkillConnect
              </span>
            </a>

            <p className="text-xs text-[#00914C] font-bold tracking-wide uppercase">
              {activeConfig.homepage.tagline}
            </p>

            <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
              {activeConfig.homepage.description} Conceived and engineered by Founder Abhishek Singh.
            </p>

            {/* All 6 Official Social Media & Community Icons */}
            <div className="pt-1">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                Follow &amp; Connect With SkillConnect
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {ALL_OFFICIAL_SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.isExternal ? '_blank' : undefined}
                    rel={item.isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={item.ariaLabel}
                    title={item.shortLabel}
                    className={`w-10 h-10 rounded-xl bg-white border border-slate-200 ${item.hoverBorder} ${item.iconColor} hover:-translate-y-0.5 hover:shadow-sm transition-all duration-150 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A859]`}
                  >
                    <SocialBrandIcon id={item.id} className="w-[18px] h-[18px]" />
                  </a>
                ))}
              </div>
            </div>

            {/* Official Email Direct Link */}
            <div className="pt-1">
              <a
                href={OFFICIAL_URLS.gmailMailto}
                aria-label={`Email SkillConnect Official at ${OFFICIAL_URLS.gmailAddress}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-[#00A859] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#00A859] shrink-0" aria-hidden="true" />
                <span>{OFFICIAL_URLS.gmailAddress}</span>
              </a>
            </div>

            {/* Launch Banner */}
            <div className="pt-1 space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800 tracking-wide">
                <Calendar className="w-3.5 h-3.5 text-[#00A859] shrink-0" aria-hidden="true" />
                <span>Target Launch: {activeConfig.homepage.launchDateString}</span>
              </div>
            </div>
          </div>

          {/* Col 2: Marketplace & Platform Navigation */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Marketplace &amp; Navigation
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 font-medium">
              <li>
                <a
                  href={getViewPath('home')}
                  onClick={(e) => handleSpaLinkClick(e, 'home', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('services')}
                  onClick={(e) => handleSpaLinkClick(e, 'services', onNavigate)}
                  className="hover:text-[#00A859] font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  Explore All Services
                </a>
              </li>
              {onOpenBecomeSeller && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenBecomeSeller}
                    className="inline-flex items-center gap-1 hover:text-[#00A859] transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#00A859]" />
                    <span>Become a Seller</span>
                  </button>
                </li>
              )}
              <li>
                <a
                  href={getViewPath('community')}
                  onClick={(e) => handleSpaLinkClick(e, 'community', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Community Hub
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('creator-dashboard')}
                  onClick={(e) => handleSpaLinkClick(e, 'creator-dashboard', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Creator Dashboard
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('client-dashboard')}
                  onClick={(e) => handleSpaLinkClick(e, 'client-dashboard', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Client Dashboard
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('about')}
                  onClick={(e) => handleSpaLinkClick(e, 'about', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  About Abhishek Singh &amp; Vision
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('features')}
                  onClick={(e) => handleSpaLinkClick(e, 'features', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Verified Features
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('showcase')}
                  onClick={(e) => handleSpaLinkClick(e, 'showcase', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Mobile App Showcase
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('launch')}
                  onClick={(e) => handleSpaLinkClick(e, 'launch', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Launch Information (1 January 2027)
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('feedback')}
                  onClick={(e) => handleSpaLinkClick(e, 'feedback', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Community Feedback &amp; Reviews
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('contact')}
                  onClick={(e) => handleSpaLinkClick(e, 'contact', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Contact &amp; Inquiries
                </a>
              </li>
              <li className="pt-1 flex items-center gap-3">
                <a
                  href={getViewPath('login')}
                  onClick={(e) => handleSpaLinkClick(e, 'login', onNavigate)}
                  className="text-[#00A859] font-bold hover:underline cursor-pointer"
                >
                  Sign In
                </a>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <a
                  href={getViewPath('register')}
                  onClick={(e) => handleSpaLinkClick(e, 'register', onNavigate)}
                  className="text-[#00A859] font-bold hover:underline cursor-pointer"
                >
                  Register Free
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Official Community & Social Channels */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Community &amp; Social
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 font-medium">
              {COMMUNITY_LINKS.map((comm) => (
                <li key={comm.id}>
                  <a
                    href={comm.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={comm.ariaLabel}
                    className="inline-flex items-center gap-1.5 text-slate-800 hover:text-[#00A859] font-semibold transition-colors"
                  >
                    {comm.id === 'whatsapp' ? (
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#00A859] shrink-0" />
                    ) : (
                      <TelegramIcon className="w-3.5 h-3.5 text-[#229ED9] shrink-0" />
                    )}
                    <span>{comm.name}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={OFFICIAL_URLS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow SkillConnect Official on Instagram (opens in a new tab)"
                  className="inline-flex items-center gap-1 hover:text-[#00A859] transition-colors"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_URLS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Connect on LinkedIn (opens in a new tab)"
                  className="inline-flex items-center gap-1 hover:text-[#00A859] transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_URLS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Subscribe to SkillConnect Official on YouTube (opens in a new tab)"
                  className="inline-flex items-center gap-1 hover:text-[#00A859] transition-colors"
                >
                  <span>YouTube</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_URLS.gmailMailto}
                  aria-label={`Send an email to ${OFFICIAL_URLS.gmailAddress}`}
                  className="inline-flex items-center gap-1 hover:text-[#00A859] transition-colors"
                >
                  <span>Official Gmail</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal, Team Socials & Developer Tools */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Compliance &amp; Legal
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 font-medium">
              <li>
                <a
                  href={getViewPath('privacy')}
                  onClick={(e) => handleSpaLinkClick(e, 'privacy', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Privacy Policy (GDPR / DPDP)
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('terms')}
                  onClick={(e) => handleSpaLinkClick(e, 'terms', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('disclaimer')}
                  onClick={(e) => handleSpaLinkClick(e, 'disclaimer', onNavigate)}
                  className="hover:text-[#00A859] transition-colors cursor-pointer"
                >
                  Platform Disclaimer
                </a>
              </li>
              <li>
                <a
                  href={getViewPath('deletion')}
                  onClick={(e) => handleSpaLinkClick(e, 'deletion', onNavigate)}
                  className="hover:text-rose-600 transition-colors cursor-pointer text-slate-700 font-semibold"
                >
                  Account &amp; Data Deletion Protocol
                </a>
              </li>
            </ul>

            {/* Team & Administration Socials */}
            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Team &amp; Administration
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <a
                  href={activeConfig.contact.founderInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-600 transition-all text-[11px] font-medium"
                  title="Abhishek Singh (Founder & Developer) on Instagram"
                >
                  <InstagramBrandIcon className="w-3 h-3 text-rose-500" />
                  <span>Abhishek</span>
                </a>
                {BRAND_CONFIG.administrationMembers.map((member) => (
                  <a
                    key={member.name}
                    href={member.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-600 transition-all text-[11px] font-medium"
                    title={`${member.name} (Administration Member) on Instagram`}
                  >
                    <InstagramBrandIcon className="w-3 h-3 text-rose-500" />
                    <span>{member.name}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenExportGuide}
                className="w-full sm:w-auto px-3.5 py-2 text-[11px] font-semibold text-slate-700 hover:text-[#00A859] bg-white border border-slate-200 hover:border-[#00A859] rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Terminal className="w-3.5 h-3.5 text-[#00A859]" />
                <span>GitHub Pages Export Guide</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Attribution Bar */}
        <div className="pt-7 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 SkillConnect Official. Independent Indian Skill Marketplace. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-2 gap-y-1.5 text-slate-600">
            <span>
              Founded &amp; Developed by{' '}
              <a
                href={OFFICIAL_URLS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-900 hover:text-[#00A859] font-semibold transition-colors"
                title="Founder & Developer Abhishek Singh on LinkedIn"
              >
                {BRAND_CONFIG.founder}
              </a>
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">|</span>
            <span>
              Administration:{' '}
              <strong className="text-slate-800">Abhay Singh · Adarsh Singh · Abhay Bharti</strong>
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => {
                if (isFounderAuthorized) {
                  onNavigate('founder-cms');
                } else if (onOpenFounderLogin) {
                  onOpenFounderLogin();
                } else {
                  onNavigate('founder-cms');
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] text-[#00914C] transition-all cursor-pointer font-bold"
              title="Founder Login & Website Control Panel"
            >
              <Lock className="w-3 h-3 text-[#00A859]" />
              <span>{isFounderAuthorized ? 'Founder CMS' : 'Founder'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
