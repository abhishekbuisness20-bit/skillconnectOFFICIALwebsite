import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  CONNECT_SOCIAL_CARDS,
  OFFICIAL_URLS,
} from '../data/socialLinks';
import {
  SocialBrandIcon,
  TelegramIcon,
  WhatsAppIcon,
} from './SocialIcons';

export const SocialCommunitySection: React.FC = () => {
  return (
    <section
      id="connect-community"
      aria-labelledby="connect-with-us-heading"
      className="py-16 lg:py-20 bg-white/75 border-t border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* 1. CONNECT WITH US SECTION */}
        <div>
          <div className="max-w-2xl mb-8">
            <h2
              id="connect-with-us-heading"
              className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance"
            >
              Connect With <span className="text-[#00A859]">SkillConnect</span>
            </h2>
            <p className="text-base text-slate-600 mt-2.5 leading-relaxed">
              Follow us, stay updated and never miss an opportunity.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CONNECT_SOCIAL_CARDS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target={item.isExternal ? '_blank' : undefined}
                rel={item.isExternal ? 'noopener noreferrer' : undefined}
                aria-label={item.ariaLabel}
                className={`group rounded-2xl bg-white border border-slate-200/90 ${item.hoverBorder} p-6 flex flex-col justify-between gap-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.07)] hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A859] focus-visible:ring-offset-2`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                    >
                      <SocialBrandIcon id={item.id} className="w-6 h-6" />
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[#00A859] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0"
                      aria-hidden="true"
                    />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#00A859] transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5 break-all">
                      {item.handle}
                    </p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#00A859]">
                  <span>{item.ctaLabel}</span>
                  <span aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform">
                    →
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* 2. JOIN OUR COMMUNITY SECTION */}
        <div
          aria-labelledby="join-community-heading"
          className="rounded-3xl bg-gradient-to-br from-[#F0FDF4] via-white to-[#ECFDF3] border border-emerald-200/80 p-7 sm:p-10 lg:p-12 shadow-[0_4px_24px_rgba(0,168,89,0.06)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <h2
                id="join-community-heading"
                className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-tight leading-tight text-balance"
              >
                Be Part of Our <span className="text-[#00A859]">Community</span>
              </h2>
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                Connect with creators, clients and professionals. Share ideas, discover opportunities and grow together.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
                <span>Official SkillConnect Channels</span>
                <span aria-hidden="true">·</span>
                <span>Creators, Clients &amp; Professionals</span>
                <span aria-hidden="true">·</span>
                <span>Free to Join</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3.5">
              <a
                href={OFFICIAL_URLS.whatsappCommunity}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join the official SkillConnect WhatsApp Community (opens in a new tab)"
                className="sc-btn-primary w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-3 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A859] focus-visible:ring-offset-2"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Join WhatsApp Community</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 opacity-90" aria-hidden="true" />
              </a>

              <a
                href={OFFICIAL_URLS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join the official SkillConnect Telegram Community (opens in a new tab)"
                className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-white hover:bg-sky-50/70 border border-slate-200 hover:border-sky-300 text-slate-900 text-sm font-bold shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-3 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A859] focus-visible:ring-offset-2"
              >
                <TelegramIcon className="w-5 h-5 shrink-0 text-[#229ED9]" />
                <span>Join Telegram Community</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
