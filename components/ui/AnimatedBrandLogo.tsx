'use client';

import type { LogoAnimationConfig, SiteContent } from '@/lib/cms-types';
import { SafeImage } from './SafeImage';

const DEFAULT_LOGO_ANIM: LogoAnimationConfig = {
  enabled: true,
  shineEnabled: true,
  animationType: 'glow-ring',
  speed: 'normal',
  glowColor: '#38bdf8',
  borderColor: '#1d4ed8',
  borderWidth: 2,
  sizeScale: 'normal',
  shape: 'circle',
};

function getDuration(speed: LogoAnimationConfig['speed'], type: LogoAnimationConfig['animationType']): string {
  const factor = speed === 'fast' ? 0.65 : speed === 'slow' ? 1.6 : 1;
  switch (type) {
    case 'spin-slow':
      return `${(14 * factor).toFixed(1)}s`;
    case 'float':
      return `${(3.6 * factor).toFixed(1)}s`;
    case 'bounce-soft':
      return `${(2.6 * factor).toFixed(1)}s`;
    case 'pulse':
      return `${(2.4 * factor).toFixed(1)}s`;
    case 'glow-ring':
    default:
      return `${(2.8 * factor).toFixed(1)}s`;
  }
}

export function AnimatedBrandLogo({
  content,
  size = 'header',
  overrideConfig,
}: {
  content: SiteContent;
  size?: 'header' | 'preview';
  overrideConfig?: LogoAnimationConfig;
}) {
  const cfg = {
    ...DEFAULT_LOGO_ANIM,
    ...(overrideConfig || content.theme?.logoAnimation || {}),
  };

  const shapeCls =
    cfg.shape === 'square'
      ? 'rounded-lg'
      : cfg.shape === 'rounded-xl'
      ? 'rounded-2xl'
      : 'rounded-full';

  const sizeCls =
    size === 'preview'
      ? cfg.sizeScale === 'large'
        ? 'w-20 h-20'
        : cfg.sizeScale === 'compact'
        ? 'w-12 h-12'
        : 'w-16 h-16'
      : cfg.sizeScale === 'large'
      ? 'w-9 h-9 min-[380px]:w-11 min-[380px]:h-11 sm:w-14 sm:h-14 md:w-[58px] md:h-[58px]'
      : cfg.sizeScale === 'compact'
      ? 'w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 sm:w-10 sm:h-10 md:w-[44px] md:h-[44px]'
      : 'w-9 h-9 min-[380px]:w-10 min-[380px]:h-10 sm:w-12 sm:h-12 md:w-[52px] md:h-[52px]';

  const animClass =
    !cfg.enabled || cfg.animationType === 'none'
      ? ''
      : cfg.animationType === 'pulse'
      ? 'klik-logo-pulse'
      : cfg.animationType === 'float'
      ? 'klik-logo-float'
      : cfg.animationType === 'glow-ring'
      ? 'klik-logo-glow-ring'
      : cfg.animationType === 'spin-slow'
      ? 'klik-logo-spin-slow'
      : cfg.animationType === 'bounce-soft'
      ? 'klik-logo-bounce-soft'
      : '';

  const shineClass = cfg.enabled && cfg.shineEnabled ? 'klik-logo-shine' : '';
  const duration = getDuration(cfg.speed, cfg.animationType);
  const shineDuration =
    cfg.speed === 'fast' ? '2.4s' : cfg.speed === 'slow' ? '5.4s' : '3.6s';

  const pxSize = size === 'preview' ? 80 : 58;

  return (
    <div
      className={`relative shrink-0 bg-white overflow-hidden transition-transform group-hover:scale-105 ${shapeCls} ${sizeCls} ${animClass} ${shineClass}`}
      style={
        {
          borderWidth: `${Math.max(0, Math.min(6, cfg.borderWidth))}px`,
          borderStyle: 'solid',
          borderColor: cfg.borderColor || '#1d4ed8',
          '--klik-logo-glow': cfg.glowColor || '#38bdf8',
          '--klik-logo-duration': duration,
          '--klik-logo-shine-duration': shineDuration,
          boxShadow: cfg.enabled
            ? `0 0 14px ${cfg.glowColor || '#38bdf8'}66`
            : undefined,
        } as React.CSSProperties
      }
    >
      <SafeImage
        src={content.contact.logoUrl}
        alt={content.contact.instituteName}
        className="w-full h-full object-cover"
        fallbackLabel="KC"
        priority={size === 'header'}
        width={pxSize}
        height={pxSize}
      />
    </div>
  );
}
