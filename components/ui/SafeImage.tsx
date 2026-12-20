'use client';

import { type CSSProperties, useState } from 'react';
import { Monitor } from 'lucide-react';
import { safeExternalUrl } from '@/src/config/siteConfig';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackLabel?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function SafeImage({
  src,
  alt,
  className = '',
  style,
  fallbackLabel,
  priority = false,
  width,
  height,
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc = src ? safeExternalUrl(src, '') : '';

  if (!safeSrc || failedSrc === safeSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0b1f66] via-[#11329e] to-[#4c1d95] text-white/90 p-4 text-center ${className}`}
        style={style}
        role="img"
        aria-label={alt}
      >
        <Monitor className="w-8 h-8 mb-2 opacity-85" />
        <span className="text-xs font-medium leading-snug max-w-[180px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      key={safeSrc}
      src={safeSrc}
      alt={alt}
      width={width}
      height={height}
      style={style}
      referrerPolicy="no-referrer"
      onLoad={() => {
        if (failedSrc === safeSrc) setFailedSrc(null);
      }}
      onError={() => setFailedSrc(safeSrc)}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  );
}
