// SECTION START: MOVING_OFFER_BANNER
// COMPONENT: MovingOfferBanner
// SECTION ID: moving-offer-banner
// ADMIN EDIT PATH: Admin > Offer Banner Manager
// CODE EDIT FILE: components/sections/MovingOfferBanner.tsx
// DATA DEPENDENCIES: content.offerBanner, content.promoOffers, content.contact

'use client';

import { MessageCircle } from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { isWithinDateWindow, pickActivePromoOffer } from '@/lib/offer-utils';
import { buildWhatsAppUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';

interface MovingOfferBannerProps {
  content: SiteContent;
  /** Skip date window hiding inside Admin live preview */
  ignoreSchedule?: boolean;
}

const BANNER_GRADIENTS: Record<string, string> = {
  'royal-purple-gold': 'linear-gradient(90deg, #081548 0%, #3b1d8f 38%, #6d28d9 68%, #0c277d 100%)',
  'cyber-blue': 'linear-gradient(90deg, #04124a 0%, #0b45d4 50%, #04124a 100%)',
  'crimson-gold': 'linear-gradient(90deg, #4c0519 0%, #9f1239 50%, #5b21b6 100%)',
  'emerald-navy': 'linear-gradient(90deg, #042f2e 0%, #0f766e 50%, #081548 100%)',
};

export function MovingOfferBanner({
  content,
  ignoreSchedule = false,
}: MovingOfferBannerProps) {
  const banner = content.offerBanner;
  if (!banner || !banner.enabled) return null;

  if (
    !ignoreSchedule &&
    !isWithinDateWindow(banner.enableExpiry, banner.startDate, banner.expiryDate)
  ) {
    return null;
  }

  // Allow highest-priority active promo offer assigned to 'banner' / 'both' to supply copy
  const activePromo = pickActivePromoOffer(content.promoOffers, 'banner');
  const displayHeading =
    activePromo && activePromo.heading
      ? activePromo.heading
      : banner.heading;
  const displayDesc =
    activePromo && activePromo.description
      ? activePromo.description
      : banner.description;
  const displayEmoji =
    activePromo && activePromo.emoji ? activePromo.emoji : banner.emoji;
  const displayImage = banner.imageUrl || activePromo?.imageUrl || '';
  const displayButtonLabel =
    banner.buttonLabel || activePromo?.buttonLabel || 'Claim Offer';
  const displayWhatsappMsg =
    activePromo?.whatsappMessage ||
    banner.whatsappMessage ||
    content.contact.whatsappDefaultMessage;

  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    displayWhatsappMsg
  );

  const background =
    banner.gradientPreset === 'custom'
      ? `linear-gradient(90deg, ${banner.bgColorStart} 0%, ${banner.bgColorEnd} 55%, ${banner.bgColorStart} 100%)`
      : BANNER_GRADIENTS[banner.gradientPreset] || BANNER_GRADIENTS['royal-purple-gold'];

  const fontClass =
    banner.fontSize === 'compact'
      ? 'text-[12px] sm:text-[13px]'
      : banner.fontSize === 'large'
      ? 'text-[14px] sm:text-[16px]'
      : 'text-[12.5px] sm:text-[14px]';

  const heightPx = Math.max(36, Math.min(72, Number(banner.heightPx) || 44));
  const durationSec = Math.max(10, Math.min(80, Number(banner.speedSeconds) || 26));

  const renderSegment = (keyPrefix: string) => (
    <div
      key={keyPrefix}
      className="flex items-center gap-4 sm:gap-6 pr-8 sm:pr-12 shrink-0 whitespace-nowrap"
    >
      {displayImage && (
        <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden border border-white/40 shrink-0 bg-white/10">
          <SafeImage
            src={displayImage}
            alt="Offer"
            className="w-full h-full object-cover"
            width={28}
            height={28}
          />
        </span>
      )}
      <span
        className={`font-display font-extrabold tracking-wide ${fontClass}`}
        style={{ color: banner.accentColor || '#ffd426' }}
      >
        {displayEmoji ? `${displayEmoji} ` : ''}
        {displayHeading}
      </span>
      {displayDesc && (
        <>
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: banner.accentColor || '#ffd426' }}
          />
          <span
            className={`font-medium ${fontClass}`}
            style={{ color: banner.textColor || '#ffffff' }}
          >
            {displayDesc}
          </span>
        </>
      )}
      {banner.showWhatsappButton && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-display font-extrabold text-[11px] sm:text-xs text-[#07123d] shadow-sm transition-transform hover:scale-105 whitespace-nowrap"
          style={{ backgroundColor: banner.accentColor || '#ffd426' }}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{displayButtonLabel}</span>
        </a>
      )}
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full shrink-0 opacity-75"
        style={{ backgroundColor: banner.accentColor || '#ffd426' }}
      />
    </div>
  );

  return (
    <div
      id="moving-offer-banner"
      role="region"
      aria-label="Current admission offer announcement"
      className="klik-marquee-container relative w-full overflow-hidden flex items-center select-none py-2 my-0.5 sm:my-1"
      style={{
        background,
        minHeight: `${heightPx}px`,
        borderTop: `1.5px solid ${banner.borderColor}bb`,
        borderBottom: `1.5px solid ${banner.borderColor}dd`,
        boxShadow: `0 4px 16px -6px rgba(4, 16, 63, 0.55), 0 0 14px -4px ${banner.borderColor}55`,
        ['--klik-marquee-duration' as string]: `${durationSec}s`,
      }}
    >
      {/* Subtle left/right edge fades for crisp entry/exit */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-10 z-10"
        style={{
          background: 'linear-gradient(90deg, rgba(6,16,58,0.85) 0%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-10 z-10"
        style={{
          background: 'linear-gradient(270deg, rgba(6,16,58,0.85) 0%, transparent 100%)',
        }}
      />

      {/* Seamless double-track infinite loop */}
      <div
        className={`klik-marquee-track ${
          banner.direction === 'ltr' ? 'klik-marquee-ltr' : 'klik-marquee-rtl'
        }`}
      >
        <div className="flex items-center">
          {renderSegment('a1')}
          {renderSegment('a2')}
        </div>
        <div className="flex items-center" aria-hidden="true">
          {renderSegment('b1')}
          {renderSegment('b2')}
        </div>
      </div>
    </div>
  );
}
// SECTION END: MOVING_OFFER_BANNER
