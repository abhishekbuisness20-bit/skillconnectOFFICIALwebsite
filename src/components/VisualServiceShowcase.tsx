import React, { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, ShieldCheck } from 'lucide-react';

interface VisualServiceShowcaseProps {
  onSelectHireTalent: () => void;
  onSelectRegisterProvider: () => void;
}

export const VisualServiceShowcase: React.FC<VisualServiceShowcaseProps> = ({
  onSelectHireTalent,
  onSelectRegisterProvider,
}) => {
  const [card1ImgFailed, setCard1ImgFailed] = useState(false);
  const [card2ImgFailed, setCard2ImgFailed] = useState(false);

  return (
    <section
      id="visual-service-showcase"
      aria-labelledby="visual-showcase-heading"
      className="py-20 relative border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#08C8F0] mb-2">
            Visual Service Showcase
          </div>
          <h2
            id="visual-showcase-heading"
            className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]"
          >
            Built for Verified Talent and Direct Client Outcomes
          </h2>
          <p className="text-base text-slate-300 mt-4 leading-relaxed">
            Whether you are hiring skilled Indian professionals or turning your completed portfolio into verified client demand, SkillConnect connects real work directly to opportunity.
          </p>
        </div>

        {/* Two Balanced Image-Based Showcase Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 1: For Customers & Companies */}
          <article className="glass-card rounded-3xl overflow-hidden border border-[#08C8F0]/25 hover:border-[#08C8F0]/55 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#071426]">
                {!card1ImgFailed ? (
                  <img
                    src="/assets/verified-professionals-card.jpg"
                    alt="Indian professionals collaborating on strategy, analytics, and verified project portfolios in a modern workspace"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setCard1ImgFailed(true)}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#071426] via-[#0b2340] to-[#071426] flex flex-col items-center justify-center p-6 text-center">
                    <ShieldCheck className="w-10 h-10 text-[#08C8F0] mb-2" aria-hidden="true" />
                    <span className="text-sm font-semibold text-white">Verified Talent Portfolios</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/35 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 flex items-center gap-2 text-xs font-medium text-[#EAF5FF]">
                  <ShieldCheck className="w-4 h-4 text-[#08C8F0] shrink-0" aria-hidden="true" />
                  <span>For Customers &amp; Companies Across India</span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  Engage Verified Indian Professionals Backed by Real Work.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Help customers and companies discover skilled professionals through verified profiles, portfolios and real project experience.
                </p>

                <ul className="space-y-2 pt-2 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#08C8F0] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Inspect live portfolios and completed deliverables before engaging.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#08C8F0] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Connect directly with specialists across technology, design, media, and business.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-6 sm:px-8 pb-7 pt-2">
              <button
                type="button"
                onClick={onSelectHireTalent}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider text-[#071426] bg-gradient-to-r from-[#08C8F0] to-[#27D879] hover:brightness-110 transition-all shadow-[0_0_20px_rgba(8,200,240,0.28)] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Hire Verified Talent</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 2: For Service Providers */}
          <article className="glass-card rounded-3xl overflow-hidden border border-[#27D879]/25 hover:border-[#27D879]/55 transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#071426]">
                {!card2ImgFailed ? (
                  <img
                    src="/assets/project-proof-card.jpg"
                    alt="Skilled service providers presenting verified project results and client deliverables on a laptop"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setCard2ImgFailed(true)}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#071426] via-[#0c2d2e] to-[#071426] flex flex-col items-center justify-center p-6 text-center">
                    <Briefcase className="w-10 h-10 text-[#27D879] mb-2" aria-hidden="true" />
                    <span className="text-sm font-semibold text-white">Direct Client Demand</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/35 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 flex items-center gap-2 text-xs font-medium text-[#EAF5FF]">
                  <Briefcase className="w-4 h-4 text-[#27D879] shrink-0" aria-hidden="true" />
                  <span>For Skilled Service Providers &amp; Independent Specialists</span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  Turn Real Project Proof Into Direct Client Demand.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Help service providers showcase completed projects, demonstrate their skills and connect with potential clients.
                </p>

                <ul className="space-y-2 pt-2 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#27D879] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Publish verifiable portfolio links and earn SkillConnect verification badges.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#27D879] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Pre-register now for priority onboarding ahead of our 1 January 2027 launch.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-6 sm:px-8 pb-7 pt-2">
              <button
                type="button"
                onClick={onSelectRegisterProvider}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider text-white bg-[#071426] border border-[#27D879]/50 hover:border-[#27D879] hover:bg-[#27D879]/15 transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Register as Service Provider</span>
                <ArrowRight className="w-4 h-4 text-[#27D879]" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
