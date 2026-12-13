import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export type AdSlotFormat = 'auto' | 'horizontal' | 'rectangle' | 'fluid';

export interface AdSlotProps {
  /**
   * Real Google AdSense Ad Unit Slot ID created in your AdSense dashboard.
   * Required — never defaults to a placeholder or fabricated ID.
   */
  adSlot: string;
  /**
   * Google AdSense Publisher Client ID.
   * Defaults to SkillConnect Official's verified publisher ID.
   */
  adClient?: string;
  /**
   * AdSense format type ('auto', 'horizontal', 'rectangle', 'fluid').
   */
  adFormat?: AdSlotFormat;
  /**
   * Whether the responsive ad unit should expand to full width on mobile.
   */
  fullWidthResponsive?: boolean;
  /**
   * Optional layout key for in-feed / fluid AdSense units.
   */
  adLayoutKey?: string;
  /**
   * Optional placement identifier for accessibility and diagnostics.
   */
  placementName?: string;
  /**
   * Additional wrapper classes for spacing within the page layout.
   */
  className?: string;
}

const VALID_SLOT_ID_PATTERN = /^\d{6,20}$/;

/**
 * Policy-compliant Google AdSense manual ad unit component (`AdSlot`).
 *
 * Only renders when supplied with an explicit, valid AdSense Ad Unit Slot ID.
 * Automatically collapses when Google AdSense marks the unit as `unfilled`
 * so no empty placeholder containers are ever shown to visitors.
 */
export const AdSlot: React.FC<AdSlotProps> = ({
  adSlot,
  adClient = 'ca-pub-8492911917617426',
  adFormat = 'auto',
  fullWidthResponsive = true,
  adLayoutKey,
  placementName = 'content-break',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef<boolean>(false);
  const [isUnfilled, setIsUnfilled] = useState(false);

  const hasValidSlot = typeof adSlot === 'string' && VALID_SLOT_ID_PATTERN.test(adSlot.trim());

  useEffect(() => {
    if (!hasValidSlot || typeof window === 'undefined') return;

    let cancelled = false;
    let rafId: number | null = null;
    let observer: MutationObserver | null = null;

    const insNode = insRef.current;
    if (insNode) {
      observer = new MutationObserver(() => {
        if (insNode.getAttribute('data-ad-status') === 'unfilled') {
          setIsUnfilled(true);
        } else if (insNode.getAttribute('data-ad-status') === 'filled') {
          setIsUnfilled(false);
        }
      });
      observer.observe(insNode, { attributes: true, attributeFilter: ['data-ad-status'] });
    }

    const timerId = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const insElement = insRef.current;
        const containerElement = containerRef.current;
        if (!insElement || !containerElement) return;
        if (!insElement.isConnected || !containerElement.isConnected) return;
        if (containerElement.offsetWidth <= 0) return;

        const alreadyInitialized =
          pushedRef.current ||
          Boolean(insElement.getAttribute('data-adsbygoogle-status')) ||
          Boolean(insElement.getAttribute('data-ad-status')) ||
          insElement.innerHTML.trim().length > 0;

        if (alreadyInitialized) return;

        try {
          window.adsbygoogle = window.adsbygoogle || [];
          window.adsbygoogle.push({});
          pushedRef.current = true;
        } catch {
          // Gracefully ignore when blocked by ad blockers or offline mode
          setIsUnfilled(true);
        }
      });
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, [adSlot, adFormat, hasValidSlot]);

  if (!hasValidSlot || isUnfilled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placementName}
      className={`w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-6 select-none ${className}`}
    >
      <div ref={containerRef} className="block w-full overflow-hidden">
        <div className="mb-1.5 text-[10px] font-mono uppercase tracking-widest text-slate-400">
          Advertisement
        </div>
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={adClient}
          data-ad-slot={adSlot.trim()}
          data-ad-format={adFormat}
          data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
          {...(adLayoutKey ? { 'data-ad-layout-key': adLayoutKey } : {})}
        />
      </div>
    </aside>
  );
};

export default AdSlot;
