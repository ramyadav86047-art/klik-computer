// SECTION START: SPECIAL_OFFER
// COMPONENT: OfferSection
// SECTION ID: offers
// ADMIN EDIT PATH: Admin > Offer Manager
// CODE EDIT FILE: components/sections/OfferSection.tsx
// DATA DEPENDENCIES: content.offer, content.contact, content.theme

'use client';

import { ArrowRight, Megaphone } from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { buildWhatsAppUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface OfferSectionProps {
  content: SiteContent;
}

export function OfferSection({ content }: OfferSectionProps) {
  // Completely remove DOM container when offer is disabled or deleted so
  // surrounding layout expands cleanly with zero blank space.
  if (!content.offer.enabled || content.offer.deleted) return null;

  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.offer.whatsappMessage || content.contact.whatsappDefaultMessage
  );

  return (
    <ScrollReveal theme={content.theme} delay={0.05} className="h-full">
      <article
        id="offers"
        className="relative h-full bg-white rounded-2xl border border-purple-200/80 shadow-md shadow-purple-950/10 p-5 sm:p-6 flex flex-col justify-between items-center text-center overflow-hidden klik-card-hover klik-shine klik-shine-periodic"
      >
        {/* Subtle corner accents */}
        <div className="absolute -top-10 -left-10 w-28 h-28 rounded-full bg-purple-100/70 blur-xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-28 h-28 rounded-full bg-amber-100/80 blur-xl pointer-events-none" />

        <div className="relative z-10 w-full">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-[#1d4ed8] flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4 -rotate-12" />
            </span>
            <h2 className="font-display font-extrabold text-xl text-[#081548]">
              {content.offer.sectionTitle}
            </h2>
          </div>

          {content.offer.bannerImageUrl ? (
            <div className="mb-3 rounded-xl overflow-hidden aspect-[16/9] border border-slate-200">
              <SafeImage
                src={content.offer.bannerImageUrl}
                alt={content.offer.offerHeading}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="relative my-2">
              <div
                style={{
                  background: `linear-gradient(125deg, ${content.offer.gradientFrom}, ${content.offer.gradientTo})`,
                }}
                className="rounded-xl px-5 py-4 text-white shadow-lg shadow-purple-900/20 transform -rotate-1"
              >
                <div className="font-display font-extrabold text-4xl sm:text-[42px] tracking-tight leading-none drop-shadow-sm">
                  <span className="text-white">
                    {content.offer.offerHeading.split(' ').slice(0, -1).join(' ')}{' '}
                  </span>
                  <span className="text-[#ffd426]">
                    {content.offer.offerHeading.split(' ').slice(-1)}
                  </span>
                </div>
              </div>

              {content.offer.hindiTagline && (
                <div className="-mt-2 mx-auto w-[96%] rounded-lg bg-[#ffd426] text-[#081548] px-3 py-2 font-bold text-sm sm:text-[15px] shadow-md transform rotate-1">
                  {content.offer.hindiTagline}
                </div>
              )}

              {content.offer.ribbonText && (
                <div className="-mt-1.5 inline-block px-5 py-1 rounded bg-red-600 text-white font-display font-bold text-xs tracking-wide shadow">
                  {content.offer.ribbonText}
                </div>
              )}
            </div>
          )}

          {content.offer.description && (
            <p className="mt-3 text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-xs mx-auto">
              {content.offer.description}
            </p>
          )}
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 mt-4 max-w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#5b21b6] to-[#db2777] text-white font-bold text-sm shadow-md klik-shine hover:brightness-105 active:scale-[0.98] transition-all text-center leading-tight sm:whitespace-nowrap"
        >
          <span>{content.offer.buttonLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </a>
      </article>
    </ScrollReveal>
  );
}
// SECTION END: SPECIAL_OFFER
