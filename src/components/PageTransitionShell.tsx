import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { AnimationScenePresetId } from '../data/animationPresets';

interface PageTransitionShellProps {
  transitionKey: string;
  presetId: AnimationScenePresetId;
  children: React.ReactNode;
}

/**
 * Distinct, non-blocking page entry transitions tuned per route.
 * Keeps browser back/forward instant (no blank exit wait) and honors prefers-reduced-motion.
 */
export const PageTransitionShell: React.FC<PageTransitionShellProps> = ({
  transitionKey,
  presetId,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div key={transitionKey} className="relative z-10">
        {children}
      </div>
    );
  }

  const getVariants = () => {
    switch (presetId) {
      case 'homepage':
        return {
          initial: { opacity: 0, y: 18, scale: 0.99 },
          animate: { opacity: 1, y: 0, scale: 1 },
          duration: 0.42,
        };
      case 'explore-services':
        return {
          initial: { opacity: 0, y: 22, rotateX: 3 },
          animate: { opacity: 1, y: 0, rotateX: 0 },
          duration: 0.36,
        };
      case 'service-detail':
        return {
          initial: { opacity: 0, x: 20, scale: 0.99 },
          animate: { opacity: 1, x: 0, scale: 1 },
          duration: 0.32,
        };
      case 'login':
        return {
          initial: { opacity: 0, scale: 0.96, y: 12 },
          animate: { opacity: 1, scale: 1, y: 0 },
          duration: 0.38,
        };
      case 'register':
        return {
          initial: { opacity: 0, y: 16, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          duration: 0.38,
        };
      case 'creator-dashboard':
        return {
          initial: { opacity: 0, x: -16 },
          animate: { opacity: 1, x: 0 },
          duration: 0.3,
        };
      case 'client-dashboard':
        return {
          initial: { opacity: 0, x: 16 },
          animate: { opacity: 1, x: 0 },
          duration: 0.3,
        };
      case 'community':
        return {
          initial: { opacity: 0, scale: 0.97, y: 18 },
          animate: { opacity: 1, scale: 1, y: 0 },
          duration: 0.4,
        };
      case 'about':
        return {
          initial: { opacity: 0, y: 20, rotateY: -2 },
          animate: { opacity: 1, y: 0, rotateY: 0 },
          duration: 0.44,
        };
      default:
        return {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          duration: 0.32,
        };
    }
  };

  const cfg = getVariants();

  return (
    <motion.div
      key={transitionKey}
      initial={cfg.initial}
      animate={cfg.animate}
      transition={{ duration: cfg.duration, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformPerspective: 1200 }}
      className="relative z-10"
    >
      {children}
    </motion.div>
  );
};
