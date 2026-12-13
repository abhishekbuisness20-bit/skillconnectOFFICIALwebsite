import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BRAND_CONFIG } from '../data/websiteContent';

export type AnimatedLogoMode =
  | 'hero-crest'
  | 'login-halo'
  | 'community-hub'
  | 'about-stage';

interface AnimatedSkillConnectLogoProps {
  mode: AnimatedLogoMode;
  className?: string;
}

/**
 * Reusable official SkillConnect Logo animation centerpiece.
 * Always renders the authentic SkillConnect logo asset from BRAND_CONFIG.logoPath
 * with emerald green, white, and brushed silver metallic 3D depth effects.
 */
export const AnimatedSkillConnectLogo: React.FC<AnimatedSkillConnectLogoProps> = ({
  mode,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (mode === 'hero-crest') {
    return (
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`inline-flex items-center gap-3.5 pr-4 pl-2 py-2 rounded-2xl bg-white border border-emerald-200/90 shadow-[0_12px_30px_-10px_rgba(0,168,89,0.22)] ${className}`}
      >
        <div className="relative w-12 h-12 rounded-xl p-[2px] sc-logo-outline-ring shrink-0 shadow-sm">
          <div className="w-full h-full rounded-[10px] overflow-hidden bg-[#061529] sc-metallic-sheen flex items-center justify-center">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="Official SkillConnect Brand Logo"
              className="w-full h-full object-cover"
              width={48}
              height={48}
            />
          </div>
        </div>
        <div className="leading-tight">
          <p className="text-xs font-extrabold tracking-tight text-slate-900">
            SkillConnect Official
          </p>
          <p className="text-[11px] font-medium text-[#00A859] mt-0.5">
            India&apos;s Verified Skill Marketplace
          </p>
        </div>
      </motion.div>
    );
  }

  if (mode === 'login-halo') {
    return (
      <div className={`relative inline-flex flex-col items-center ${className}`}>
        <div className="relative w-28 h-28 flex items-center justify-center">
          {/* Outer Soft Light Ring */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#00A859]/25 via-slate-200/50 to-emerald-300/20 blur-xl"
          />
          {/* Animated Rotating Metallic Outline */}
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-[28px] p-[2.5px] sc-logo-outline-ring sc-orbit-slow opacity-95"
          >
            <div className="w-full h-full rounded-[25.5px] bg-white" />
          </div>
          {/* Official SkillConnect Logo Center Medallion */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, rotateY: -18 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-22 h-22 rounded-[22px] overflow-hidden bg-[#061529] border border-slate-200/80 shadow-[0_14px_32px_-8px_rgba(0,168,89,0.28)] sc-metallic-sheen"
          >
            <img
              src={BRAND_CONFIG.logoPath}
              alt="SkillConnect Official Logo"
              className="w-full h-full object-cover"
              width={88}
              height={88}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  if (mode === 'community-hub') {
    const orbitNodes = [
      { label: 'Creators', top: '8%', left: '14%' },
      { label: 'Clients', top: '12%', right: '12%' },
      { label: 'Mentors', bottom: '12%', left: '10%' },
      { label: 'Studios', bottom: '10%', right: '14%' },
    ];

    return (
      <div
        className={`relative w-full max-w-md mx-auto aspect-[4/3] rounded-3xl bg-gradient-to-br from-[#F0FDF4] via-white to-slate-50 border border-emerald-200/80 shadow-[0_20px_50px_-18px_rgba(0,168,89,0.18)] flex items-center justify-center overflow-hidden ${className}`}
      >
        {/* Subtle Connected Network SVG */}
        <svg
          viewBox="0 0 400 300"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
        >
          <g stroke="#00A859" strokeOpacity="0.22" strokeWidth="1.5">
            <line x1="80" y1="54" x2="200" y2="150" />
            <line x1="322" y1="62" x2="200" y2="150" />
            <line x1="70" y1="242" x2="200" y2="150" />
            <line x1="320" y1="246" x2="200" y2="150" />
            <line x1="80" y1="54" x2="322" y2="62" strokeDasharray="4 5" />
            <line x1="70" y1="242" x2="320" y2="246" strokeDasharray="4 5" />
          </g>
          <circle
            cx="200"
            cy="150"
            r="84"
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.28"
            strokeWidth="1.25"
            strokeDasharray="6 6"
          />
          <circle
            cx="200"
            cy="150"
            r="116"
            fill="none"
            stroke="#00A859"
            strokeOpacity="0.16"
            strokeWidth="1.25"
          />
        </svg>

        {/* Orbiting Ring */}
        <div
          aria-hidden="true"
          className="absolute w-44 h-44 rounded-full border border-emerald-300/60 sc-orbit-slow"
        >
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#00A859] shadow-sm" />
        </div>
        <div
          aria-hidden="true"
          className="absolute w-60 h-60 rounded-full border border-slate-300/60 sc-orbit-reverse"
        >
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-slate-400" />
        </div>

        {/* Connected Community Nodes */}
        {orbitNodes.map((node) => (
          <div
            key={node.label}
            style={{
              top: node.top,
              left: node.left,
              right: node.right,
              bottom: node.bottom,
            }}
            className="absolute px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs text-[11px] font-bold text-slate-700"
          >
            {node.label}
          </div>
        ))}

        {/* Center Official SkillConnect Logo Hub */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-28 h-28 rounded-3xl p-[3px] sc-logo-outline-ring shadow-[0_18px_40px_-10px_rgba(0,168,89,0.34)] sc-float-gentle"
        >
          <div className="w-full h-full rounded-[21px] overflow-hidden bg-[#061529] sc-metallic-sheen">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="SkillConnect Official Community Network Hub Logo"
              className="w-full h-full object-cover"
              width={112}
              height={112}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  // mode === 'about-stage'
  return (
    <div
      className={`relative rounded-3xl bg-gradient-to-br from-white via-[#F3FCF7] to-slate-100/90 border border-emerald-200/80 p-8 sm:p-10 shadow-[0_24px_55px_-20px_rgba(15,23,42,0.14)] overflow-hidden ${className}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Monumental Official Logo Presentation */}
        <div className="lg:col-span-5 flex items-center justify-center relative py-4">
          <div
            aria-hidden="true"
            className="absolute w-56 h-56 rounded-full border border-emerald-200/80 sc-orbit-slow"
          >
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#00A859]" />
          </div>
          <div
            aria-hidden="true"
            className="absolute w-68 h-68 rounded-full border border-slate-300/60 sc-orbit-reverse"
          >
            <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-slate-400" />
          </div>

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.9, rotateY: -22, rotateX: 8 }
            }
            animate={{ opacity: 1, scale: 1, rotateY: 0, rotateX: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-40 h-40 sm:w-44 sm:h-44 rounded-[32px] p-[3.5px] sc-logo-outline-ring shadow-[0_24px_48px_-14px_rgba(0,168,89,0.38)] sc-float-gentle"
          >
            <div className="w-full h-full rounded-[29px] overflow-hidden bg-[#061529] sc-metallic-sheen">
              <img
                src={BRAND_CONFIG.logoPath}
                alt="SkillConnect Official Brand Identity Emblem"
                className="w-full h-full object-cover"
                width={176}
                height={176}
              />
            </div>
          </motion.div>
        </div>

        {/* Right: Brand Identity Statement */}
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
            Official Brand Identity
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            Two Interlocking Figures. One Connected Indian Skill Ecosystem.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            The official SkillConnect emblem symbolizes the direct bond between skilled Indian creators and forward-thinking clients—built on verified identity, transparent INR pricing, and zero-friction collaboration.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-500">
            <span className="text-slate-900">Founded by {BRAND_CONFIG.founder}</span>
            <span aria-hidden="true">·</span>
            <span>Emerald &amp; Silver Identity</span>
            <span aria-hidden="true">·</span>
            <span>App Launch: {BRAND_CONFIG.launchDateString}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
