'use client';

import { Globe } from 'lucide-react';
import type { SiteContent, SocialLinkItem, SocialPlatformKey } from '@/lib/cms-types';
import { safeExternalUrl } from '@/src/config/siteConfig';
import { SafeImage } from './SafeImage';

export const SOCIAL_PLATFORM_OPTIONS: Array<{
  key: SocialPlatformKey;
  label: string;
  defaultUrl: string;
  defaultBg: string;
}> = [
  { key: 'youtube', label: 'YouTube', defaultUrl: 'https://www.youtube.com', defaultBg: '#FF0000' },
  { key: 'instagram', label: 'Instagram', defaultUrl: 'https://www.instagram.com', defaultBg: '#E1306C' },
  { key: 'google_maps', label: 'Google Maps', defaultUrl: 'https://www.google.com/maps', defaultBg: '#FFFFFF' },
  { key: 'facebook', label: 'Facebook', defaultUrl: 'https://www.facebook.com', defaultBg: '#1877F2' },
  { key: 'whatsapp', label: 'WhatsApp', defaultUrl: 'https://wa.me/919175547890', defaultBg: '#25D366' },
  { key: 'twitter', label: 'X / Twitter', defaultUrl: 'https://x.com', defaultBg: '#0F172A' },
  { key: 'linkedin', label: 'LinkedIn', defaultUrl: 'https://www.linkedin.com', defaultBg: '#0A66C2' },
  { key: 'telegram', label: 'Telegram', defaultUrl: 'https://t.me', defaultBg: '#229ED9' },
  { key: 'website', label: 'Website', defaultUrl: 'https://klikcomputer.in', defaultBg: '#1D4ED8' },
  { key: 'custom', label: 'Custom Logo', defaultUrl: 'https://', defaultBg: '#0F172A' },
];

export function SocialPlatformBadge({
  platform,
  label,
  logoUrl,
  bgColor,
  size = 'sm',
}: {
  platform: SocialPlatformKey;
  label: string;
  logoUrl?: string;
  bgColor?: string;
  size?: 'xs' | 'sm' | 'md';
}) {
  const boxCls =
    size === 'xs'
      ? 'w-6 h-6'
      : size === 'md'
      ? 'w-9 h-9'
      : 'w-8 h-8';

  const iconCls =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'md'
      ? 'w-5 h-5'
      : 'w-4 h-4';

  // Custom uploaded logo takes priority whenever provided
  if (logoUrl && logoUrl.trim()) {
    return (
      <span
        className={`${boxCls} rounded-full overflow-hidden flex items-center justify-center shrink-0 border border-white/25 bg-white shadow-sm`}
        style={bgColor ? { backgroundColor: bgColor } : undefined}
      >
        <SafeImage
          src={logoUrl}
          alt={label}
          className="w-full h-full object-cover"
          fallbackLabel={label.slice(0, 2).toUpperCase()}
        />
      </span>
    );
  }

  switch (platform) {
    case 'youtube':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm`}
          style={{ backgroundColor: bgColor || '#FF0000' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"
            />
          </svg>
        </span>
      );

    case 'instagram':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm`}
          style={{
            background:
              bgColor && bgColor !== '#E1306C'
                ? bgColor
                : 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
          }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} fill="none" aria-hidden="true">
            <rect
              x="2.6"
              y="2.6"
              width="18.8"
              height="18.8"
              rx="5.4"
              stroke="#FFFFFF"
              strokeWidth="2.1"
            />
            <circle cx="12" cy="12" r="4.3" stroke="#FFFFFF" strokeWidth="2.1" />
            <circle cx="17.3" cy="6.7" r="1.25" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case 'google_maps':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm border border-slate-200/70`}
          style={{ backgroundColor: bgColor || '#FFFFFF' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 2.2c-3.9 0-7 3.1-7 7 0 5.3 7 12.6 7 12.6s7-7.3 7-12.6c0-3.9-3.1-7-7-7Z"
            />
            <path
              fill="#4285F4"
              d="M12 2.2a7 7 0 0 0-7 7c0 1.4.4 2.8 1.1 4.1l5.9-4.1V2.2Z"
            />
            <path
              fill="#FBBC05"
              d="M6.1 13.3c1.6 3.1 4.5 6.8 5.9 8.5V9.2l-5.9 4.1Z"
            />
            <path
              fill="#34A853"
              d="M12 9.2v12.6c1.4-1.7 4.3-5.4 5.9-8.5l-5.9-4.1Z"
            />
            <circle cx="12" cy="9.2" r="3" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case 'facebook':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm`}
          style={{ backgroundColor: bgColor || '#1877F2' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="M14.2 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H8v3.2h2.8V21h3.4Z"
            />
          </svg>
        </span>
      );

    case 'whatsapp':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm`}
          style={{ backgroundColor: bgColor || '#25D366' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="M12.04 2a9.9 9.9 0 0 0-8.44 15.1L2 22l5.05-1.56A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3 .93.96-2.92-.2-.3a8.18 8.18 0 1 1 6.71 3.61Zm4.49-6.12c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.1-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.37 1 2.54c.13.16 1.74 2.65 4.21 3.72.59.25 1.05.4 1.4.52.59.19 1.13.16 1.56.1.48-.07 1.45-.6 1.66-1.17.2-.57.2-1.07.14-1.17-.06-.1-.22-.16-.47-.29Z"
            />
          </svg>
        </span>
      );

    case 'twitter':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm border border-white/15`}
          style={{ backgroundColor: bgColor || '#0F172A' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.83L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"
            />
          </svg>
        </span>
      );

    case 'linkedin':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm`}
          style={{ backgroundColor: bgColor || '#0A66C2' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.32-1.77-4.86-4.14-4.86-1.91 0-2.76 1.05-3.24 1.79V8.5H9.69c.05.97 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.48v5.9h3.38l.16-6.48Z"
            />
          </svg>
        </span>
      );

    case 'telegram':
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm`}
          style={{ backgroundColor: bgColor || '#229ED9' }}
        >
          <svg viewBox="0 0 24 24" className={iconCls} aria-hidden="true">
            <path
              fill="#FFFFFF"
              d="m20.66 4.2-2.78 13.1c-.21.93-.76 1.16-1.54.72l-4.25-3.13-2.05 1.97c-.23.23-.42.42-.85.42l.3-4.33 7.88-7.12c.34-.3-.07-.47-.53-.17L7.1 11.9 2.9 10.6c-.91-.29-.93-.91.19-1.35l16.38-6.31c.76-.28 1.42.17 1.19 1.26Z"
            />
          </svg>
        </span>
      );

    case 'website':
    case 'custom':
    default:
      return (
        <span
          className={`${boxCls} rounded-full flex items-center justify-center shrink-0 shadow-sm text-white`}
          style={{ backgroundColor: bgColor || '#1D4ED8' }}
        >
          <Globe className={iconCls} />
        </span>
      );
  }
}

export function getVisibleSocialLinks(content: SiteContent): SocialLinkItem[] {
  const list = Array.isArray(content.contact.socialLinks) && content.contact.socialLinks.length > 0
    ? content.contact.socialLinks
    : [
        {
          id: 'soc-youtube',
          platform: 'youtube' as SocialPlatformKey,
          label: 'YouTube',
          url: content.contact.socials?.youtube || 'https://www.youtube.com',
          visible: true,
          order: 1,
        },
        {
          id: 'soc-instagram',
          platform: 'instagram' as SocialPlatformKey,
          label: 'Instagram',
          url: content.contact.socials?.instagram || 'https://www.instagram.com',
          visible: true,
          order: 2,
        },
        {
          id: 'soc-maps',
          platform: 'google_maps' as SocialPlatformKey,
          label: 'Google Maps',
          url: content.contact.googleMapsUrl || content.contact.socials?.google || 'https://www.google.com/maps',
          visible: true,
          order: 3,
        },
      ];

  return [...list]
    .filter((item) => item.visible && item.url.trim().length > 0)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export function SocialMediaLinks({
  content,
  size = 'sm',
  showLabels = false,
  className = '',
}: {
  content: SiteContent;
  size?: 'xs' | 'sm' | 'md';
  showLabels?: boolean;
  className?: string;
}) {
  const links = getVisibleSocialLinks(content);
  if (links.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {links.map((item) => (
        <a
          key={item.id}
          href={safeExternalUrl(item.url)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          className={`inline-flex items-center gap-1.5 transition-transform hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#ffd426] rounded-full ${
            showLabels ? 'pr-2.5 bg-white/10 hover:bg-white/15 py-0.5 pl-0.5' : ''
          }`}
        >
          <SocialPlatformBadge
            platform={item.platform}
            label={item.label}
            logoUrl={item.logoUrl}
            bgColor={item.bgColor}
            size={size}
          />
          {showLabels && (
            <span className="text-xs font-semibold text-white whitespace-nowrap">
              {item.label}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}
