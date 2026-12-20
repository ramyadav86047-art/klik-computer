'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import type { ThemeAnimationSettings } from '@/lib/cms-types';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
  theme: ThemeAnimationSettings;
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  theme,
}: ScrollRevealProps) {
  const prefersReduced = useReducedMotion();

  if (!theme.animationsEnabled || prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const dist =
    theme.animationIntensity === 'low'
      ? 10
      : theme.animationIntensity === 'high'
      ? 26
      : 16;

  const duration =
    theme.transitionSpeed === 'fast'
      ? 0.25
      : theme.transitionSpeed === 'smooth'
      ? 0.65
      : 0.42;

  const initialOffset =
    direction === 'up'
      ? { y: dist, x: 0 }
      : direction === 'left'
      ? { x: -dist, y: 0 }
      : direction === 'right'
      ? { x: dist, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
