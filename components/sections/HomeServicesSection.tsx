// SECTION START: HOME_SERVICES_SHOWROOM
// COMPONENT: HomeServicesSection
// SECTION ID: home-services
// ADMIN EDIT PATH: Admin > Services & Sales
// CODE EDIT FILE: components/sections/HomeServicesSection.tsx
// DATA DEPENDENCIES: content.services, content.contact, content.theme

'use client';

import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  MessageCircle,
  Phone,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { getIconComponent } from '@/lib/icon-map';
import { buildTelUrl, buildWhatsAppUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface HomeServicesSectionProps {
  content: SiteContent;
}

export function HomeServicesSection({ content }: HomeServicesSectionProps) {
  const services = content.services;
  if (!services || !services.homeSectionVisible) return null;

  const cards = [...services.homeCards]
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);

  if (cards.length === 0) return null;

  const gridColsClass =
    cards.length === 1
      ? 'grid-cols-1 max-w-2xl mx-auto'
      : cards.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  const telUrl = buildTelUrl(content.contact.phone);

  return (
    <section
      id="home-services"
      className="relative py-12 md:py-16 overflow-hidden bg-[#060f36] text-white"
    >
      {/* Subtle Navy / Blue / Purple / Cyan Showroom Lighting */}
      <div
        aria-hidden="true"
        className="absolute inset-0 klik-tech-grid opacity-35 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 left-1/4 w-[28rem] h-[28rem] rounded-full bg-blue-600/20 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 right-1/5 w-[26rem] h-[26rem] rounded-full bg-purple-600/25 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 -left-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 lg:px-6">
        {/* Heading Block */}
        <ScrollReveal theme={content.theme} className="text-center max-w-3xl mx-auto mb-10">
          {services.homeSectionEyebrow && (
            <div className="text-xs sm:text-sm font-semibold text-cyan-300 tracking-wide mb-2">
              {services.homeSectionEyebrow}
            </div>
          )}
          <div className="flex items-center justify-center gap-4 md:gap-6">
            <span className="hidden sm:block h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-cyan-400/60" />
            <h2 className="font-display font-extrabold text-[clamp(1.75rem,3.2vw,2.6rem)] tracking-tight leading-tight text-balance text-white">
              {services.homeSectionTitle}
            </h2>
            <span className="hidden sm:block h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-cyan-400/60" />
          </div>
          <p className="mt-3 text-sm sm:text-base text-blue-100/85 leading-relaxed">
            {services.homeSectionSubtitle}
          </p>
        </ScrollReveal>

        {/* Premium 3-Card Technology Showroom Grid */}
        <div className={`grid gap-6 items-stretch ${gridColsClass}`}>
          {cards.map((card, idx) => {
            const Icon = getIconComponent(card.iconKey);
            const whatsappUrl = buildWhatsAppUrl(
              content.contact.whatsappNumber,
              card.whatsappMessage ||
                `Hello ${content.contact.instituteName}, I want to enquire about ${card.title}.`
            );
            const targetHref = card.targetCategoryId
              ? `/service?category=${encodeURIComponent(card.targetCategoryId)}`
              : '/service';

            return (
              <ScrollReveal
                key={card.id}
                theme={content.theme}
                delay={Math.min(idx * 0.06, 0.2)}
                className="h-full"
              >
                <article className="group h-full rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/15 hover:border-cyan-300/45 shadow-xl shadow-blue-950/40 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1">
                  {/* Framed Visual Showcase Header */}
                  <div
                    className="relative h-44 sm:h-48 overflow-hidden flex items-center justify-center border-b border-white/10"
                    style={{
                      background: `linear-gradient(135deg, ${card.accentFrom}38, ${card.accentTo}48)`,
                    }}
                  >
                    {card.imageUrl ? (
                      <>
                        <SafeImage
                          src={card.imageUrl}
                          alt={card.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060f36]/90 via-[#060f36]/35 to-transparent" />
                      </>
                    ) : (
                      <div className="relative w-full h-full flex items-center justify-center p-6">
                        {/* Clean geometric framing lines */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 opacity-25 klik-tech-grid"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute w-36 h-36 rounded-full blur-2xl opacity-45"
                          style={{
                            background: `radial-gradient(circle, ${card.accentTo}, transparent 70%)`,
                          }}
                        />
                        <div
                          className="relative z-10 w-20 h-20 rounded-2xl border border-white/25 shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                          style={{
                            background: `linear-gradient(145deg, ${card.accentFrom}, ${card.accentTo})`,
                          }}
                        >
                          <Icon className="w-10 h-10 text-white" />
                        </div>
                      </div>
                    )}

                    {/* Bottom Card Title Overlay */}
                    <div className="absolute bottom-3 left-4 right-4 sm:left-5 sm:right-5 flex items-end justify-between gap-2 z-10">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-cyan-200/95 break-words">
                          {card.subtitle}
                        </div>
                        <h3 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white leading-tight break-words">
                          {card.title}
                        </h3>
                      </div>
                      <span className="text-xs font-mono text-white/60 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <p className="text-sm text-blue-100/85 leading-relaxed">
                        {card.description}
                      </p>

                      {card.items.length > 0 && (
                        <ul className="grid grid-cols-1 gap-2 pt-2 border-t border-white/10">
                          {card.items.map((item, iIdx) => (
                            <li
                              key={`${item}-${iIdx}`}
                              className="flex items-start gap-2.5 text-[13px] text-white/90"
                            >
                              <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                              <span className="leading-snug">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-3 flex flex-col sm:flex-row gap-2.5">
                      <Link
                        href={targetHref}
                        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl bg-white text-[#081548] hover:bg-[#ffd426] font-bold text-xs sm:text-sm transition-colors text-center leading-tight sm:whitespace-nowrap"
                      >
                        <span>{card.viewButtonLabel || 'View Services'}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </Link>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-colors klik-shine text-center leading-tight sm:whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{card.whatsappButtonLabel || 'WhatsApp Enquiry'}</span>
                      </a>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom Showroom Strip */}
        <div className="mt-8 rounded-2xl bg-white/[0.05] border border-white/12 px-5 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center md:text-left">
            <span className="hidden sm:flex w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-300/30 items-center justify-center text-cyan-300 shrink-0">
              <Cpu className="w-5 h-5" />
            </span>
            <div>
              <div className="font-display font-bold text-sm sm:text-base text-white">
                Explore All 7 Service &amp; Product Categories
              </div>
              <div className="text-xs text-blue-100/80">
                Laptop &amp; Desktop · Printers · CCTV · Networking · Accessories · Components · Tech Products
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <a
              href={telUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#ffd426]" />
              <span>Call Now</span>
            </a>
            <Link
              href="/service"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ffd426] to-[#facc15] text-[#081548] font-display font-extrabold text-xs sm:text-sm klik-glow-gold klik-shine hover:brightness-105 transition-all whitespace-nowrap"
            >
              <span>Open Service Page</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
// SECTION END: HOME_SERVICES_SHOWROOM
