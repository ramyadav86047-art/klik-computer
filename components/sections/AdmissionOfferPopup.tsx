// SECTION START: ADMISSION_OFFER_POPUP
// COMPONENT: AdmissionOfferPopup
// SECTION ID: admission-offer-popup
// ADMIN EDIT PATH: Admin > Admission Popup Manager
// CODE EDIT FILE: components/sections/AdmissionOfferPopup.tsx
// DATA DEPENDENCIES: content.admissionPopup, content.promoOffers, content.contact

'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { isWithinDateWindow, pickActivePromoOffer } from '@/lib/offer-utils';
import { buildWhatsAppUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';

interface AdmissionOfferPopupProps {
  content: SiteContent;
  /** Preview mode inside Admin Panel bypasses timers/frequency/schedule */
  forceOpen?: boolean;
  forceViewport?: 'desktop' | 'mobile';
  onPreviewClose?: () => void;
  disabledInPreview?: boolean;
}

const SESSION_KEY = 'klik_offer_popup_seen_session';
const LOCAL_KEY = 'klik_offer_popup_seen_ts';

export function AdmissionOfferPopup({
  content,
  forceOpen = false,
  forceViewport,
  onPreviewClose,
  disabledInPreview = false,
}: AdmissionOfferPopupProps) {
  const popup = content.admissionPopup;
  const [open, setOpen] = useState(false);
  const [progressPct, setProgressPct] = useState(100);

  const dismiss = useCallback(() => {
    setOpen(false);
    if (forceOpen) {
      onPreviewClose?.();
      return;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
      localStorage.setItem(LOCAL_KEY, String(Date.now()));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }, [forceOpen, onPreviewClose]);

  useEffect(() => {
    if (forceOpen) return;
    if (disabledInPreview) return;
    if (!popup || !popup.enabled) return;

    // Date schedule check
    if (!isWithinDateWindow(popup.enableExpiry, popup.startDate, popup.expiryDate)) {
      return;
    }

    // Device target check
    const isMobileViewport = window.innerWidth < 768;
    if (popup.deviceTarget === 'mobile' && !isMobileViewport) return;
    if (popup.deviceTarget === 'desktop' && isMobileViewport) return;

    // Frequency check
    try {
      const seenSession = sessionStorage.getItem(SESSION_KEY) === '1';
      if (seenSession && popup.frequency !== 'every_visit') {
        return;
      }
      if (popup.frequency === 'once_per_day') {
        const last = Number(localStorage.getItem(LOCAL_KEY) || '0');
        if (last && Date.now() - last < 24 * 60 * 60 * 1000) return;
      } else if (popup.frequency === 'custom_minutes') {
        const last = Number(localStorage.getItem(LOCAL_KEY) || '0');
        const cooldownMs = Math.max(1, popup.cooldownMinutes || 60) * 60 * 1000;
        if (last && Date.now() - last < cooldownMs) return;
      }
    } catch {
      // Allow popup once if storage blocked
    }

    const delayMs = Math.max(0, Math.min(30, Number(popup.delaySeconds) || 0)) * 1000;
    const autoCloseMs =
      Math.max(0, Math.min(60, Number(popup.autoCloseSeconds) || 0)) * 1000;

    let closeTimer: number | undefined;
    let progressInterval: number | undefined;

    const openTimer = window.setTimeout(() => {
      setOpen(true);
      setProgressPct(100);
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
        localStorage.setItem(LOCAL_KEY, String(Date.now()));
      } catch {
        // Ignore
      }

      if (autoCloseMs > 0) {
        const startedAt = Date.now();
        progressInterval = window.setInterval(() => {
          const elapsed = Date.now() - startedAt;
          const remaining = Math.max(0, 100 - (elapsed / autoCloseMs) * 100);
          setProgressPct(remaining);
        }, 120);

        closeTimer = window.setTimeout(() => {
          setOpen(false);
        }, autoCloseMs);
      }
    }, delayMs);

    return () => {
      window.clearTimeout(openTimer);
      if (closeTimer) window.clearTimeout(closeTimer);
      if (progressInterval) window.clearInterval(progressInterval);
    };
  }, [popup, forceOpen, disabledInPreview]);

  useEffect(() => {
    const visible = forceOpen || open;
    if (!visible || forceOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, forceOpen, dismiss]);

  if (!popup) return null;
  const isVisible = forceOpen || open;
  if (!isVisible) return null;

  // Pick highest-priority active promo offer assigned to popup / both
  const activePromo = pickActivePromoOffer(content.promoOffers, 'popup');
  const heading = activePromo?.heading || popup.heading;
  const mainOffer = activePromo?.mainOffer || popup.mainOffer;
  const description = activePromo?.description || popup.description;
  const badgeText = activePromo?.badgeText || popup.badgeText;
  const imageUrl = popup.showImage ? activePromo?.imageUrl || popup.imageUrl : '';
  const buttonLabel = popup.buttonLabel || activePromo?.buttonLabel || 'ENROLL NOW';
  const whatsappMessage =
    activePromo?.whatsappMessage ||
    popup.whatsappMessage ||
    content.contact.whatsappDefaultMessage;

  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    whatsappMessage
  );

  const isForcedMobile = forceViewport === 'mobile';

  const maxWidthCls = isForcedMobile
    ? 'max-w-[356px]'
    : popup.popupWidth === 'compact'
    ? 'max-w-[560px]'
    : popup.popupWidth === 'wide'
    ? 'max-w-[820px]'
    : 'max-w-[680px]';

  const background = popup.gradientEnabled
    ? `linear-gradient(135deg, ${popup.bgColor} 0%, ${popup.bgColorEnd} 100%)`
    : popup.bgColor;

  const shadowCss =
    popup.shadowStyle === 'none'
      ? 'none'
      : popup.shadowStyle === 'soft'
      ? '0 18px 42px -12px rgba(0,0,0,0.45)'
      : '0 26px 65px -10px rgba(0,0,0,0.68)';

  const borderStyle: React.CSSProperties =
    popup.frameStyle === 'gold-premium'
      ? {
          border: `2px solid ${popup.borderColor || '#ffd426'}`,
          boxShadow: popup.glowEnabled
            ? `${shadowCss}, 0 0 32px -4px ${popup.borderColor || '#ffd426'}88`
            : shadowCss,
        }
      : popup.frameStyle === 'neon-glow'
      ? {
          border: `2px solid ${popup.borderColor || '#38bdf8'}`,
          boxShadow: popup.glowEnabled
            ? `${shadowCss}, 0 0 36px -4px ${popup.borderColor || '#38bdf8'}99`
            : shadowCss,
        }
      : popup.frameStyle === 'sharp-border'
      ? {
          border: `2px solid ${popup.borderColor || '#ffd426'}`,
          boxShadow: shadowCss,
        }
      : {
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: shadowCss,
        };

  const scale =
    popup.fontSizeScale === 'compact'
      ? 0.9
      : popup.fontSizeScale === 'large'
      ? 1.08
      : 1;

  const isTopImage = popup.imagePosition === 'top' || isForcedMobile;
  const isRightImage = popup.imagePosition === 'right' && !isForcedMobile;

  const imageHeightCls = isTopImage
    ? popup.imageSize === 'small'
      ? 'h-28'
      : popup.imageSize === 'large'
      ? 'h-40'
      : 'h-32 sm:h-36'
    : 'h-40 sm:h-full min-h-[210px]';

  const cardBody = (
    <div
      className={`relative w-full ${maxWidthCls} max-h-[90dvh] overflow-y-auto ${popup.borderRadius || 'rounded-2xl'} text-white klik-popup-card`}
      style={{
        background,
        ...borderStyle,
        minHeight: !isForcedMobile && popup.popupHeight === 'tall' ? '400px' : undefined,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top-right Close (X) button */}
      {popup.showCloseButton && (
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close admission offer popup"
          className="absolute top-3 right-3 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/35 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      )}

      <div
        className={`flex ${
          isTopImage
            ? 'flex-col'
            : isRightImage
            ? 'flex-col md:flex-row-reverse'
            : 'flex-col md:flex-row'
        } items-stretch`}
      >
        {/* Optional Offer Visual */}
        {imageUrl && (
          <div
            className={`relative overflow-hidden shrink-0 ${
              isTopImage
                ? `w-full ${imageHeightCls}`
                : popup.imageSize === 'small'
                ? 'w-full md:w-[36%]'
                : popup.imageSize === 'large'
                ? 'w-full md:w-[50%]'
                : 'w-full md:w-[44%]'
            }`}
          >
            <SafeImage
              src={imageUrl}
              alt={mainOffer}
              className={`w-full object-cover object-center ${imageHeightCls}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isTopImage
                  ? 'linear-gradient(180deg, transparent 50%, rgba(6,20,72,0.82) 100%)'
                  : 'linear-gradient(90deg, rgba(6,20,72,0.12) 0%, rgba(6,20,72,0.45) 100%)',
              }}
            />
          </div>
        )}

        {/* Offer Content */}
        <div
          className={`flex-1 flex flex-col justify-center ${
            isForcedMobile ? 'p-4' : 'p-5 sm:p-6 md:p-7'
          } text-center md:text-left`}
        >
          {badgeText && (
            <div className="mb-2 flex justify-center md:justify-start">
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-display font-extrabold tracking-wider uppercase"
                style={{
                  backgroundColor: `${popup.borderColor || '#ffd426'}24`,
                  color: popup.headingColor || '#ffd426',
                  border: `1px solid ${popup.borderColor || '#ffd426'}80`,
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>{badgeText}</span>
              </span>
            </div>
          )}

          <h2
            className="font-display font-extrabold leading-snug pr-6 md:pr-8"
            style={{
              color: popup.headingColor || '#ffd426',
              fontSize: `clamp(0.95rem, ${(1.15 * scale).toFixed(2)}rem, ${(1.25 * scale).toFixed(2)}rem)`,
            }}
          >
            {heading}
          </h2>

          <div
            className="mt-1.5 font-display font-extrabold tracking-tight leading-[1.08]"
            style={{
              color: popup.offerTextColor || '#ffffff',
              fontSize: `clamp(1.4rem, ${(2.1 * scale).toFixed(2)}rem, ${(2.25 * scale).toFixed(2)}rem)`,
            }}
          >
            {mainOffer}
          </div>

          <p
            className="mt-2.5 leading-relaxed"
            style={{
              color: popup.textColor || '#dbeafe',
              fontSize: `clamp(0.8rem, ${(0.92 * scale).toFixed(2)}rem, ${(0.96 * scale).toFixed(2)}rem)`,
            }}
          >
            {description}
          </p>

          {popup.countdownText && (
            <p className="mt-2 text-[11px] sm:text-xs font-semibold text-amber-200/95">
              {popup.countdownText}
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center md:justify-start gap-2.5">
            {popup.showWhatsappButton && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!forceOpen) dismiss();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full font-display font-extrabold text-xs sm:text-sm shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] text-center leading-tight"
                style={{
                  backgroundColor: popup.buttonBgColor || '#ffd426',
                  color: popup.buttonTextColor || '#07123d',
                }}
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{buttonLabel}</span>
              </a>
            )}
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-white font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer text-center"
            >
              {popup.closeButtonLabel || 'CLOSE'}
            </button>
          </div>
        </div>
      </div>

      {/* Auto-close Progress Indicator */}
      {!forceOpen && popup.autoCloseSeconds > 0 && (
        <div
          aria-hidden="true"
          className="h-1 w-full bg-white/10 overflow-hidden"
        >
          <div
            className="h-full transition-[width] duration-100 linear"
            style={{
              width: `${progressPct}%`,
              backgroundColor: popup.borderColor || '#ffd426',
            }}
          />
        </div>
      )}
    </div>
  );

  // Embedded inline preview mode inside Admin Panel
  if (forceOpen) {
    return (
      <div className="w-full flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 rounded-xl">
        {cardBody}
      </div>
    );
  }

  return (
    <div
      id="admission-offer-popup"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      onClick={dismiss}
      className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 klik-popup-backdrop"
    >
      {cardBody}
    </div>
  );
}
// SECTION END: ADMISSION_OFFER_POPUP
