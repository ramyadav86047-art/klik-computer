// SECTION START: HERO
// COMPONENT: HeroSection
// SECTION ID: home-hero
// ADMIN EDIT PATH: Admin > Homepage Design & Content Manager
// CODE EDIT FILE: components/sections/HeroSection.tsx
// DATA DEPENDENCIES: content.heroBanner, content.contact, content.theme

'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Phone,
  Play,
  X,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { getIconComponent } from '@/lib/icon-map';
import { buildTelUrl, buildWhatsAppUrl, safeExternalUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';

interface HeroSectionProps {
  content: SiteContent;
  /** Optional preview override used inside Admin Panel Desktop/Mobile previewer */
  forceViewport?: 'desktop' | 'mobile';
}

const GRADIENT_PRESETS: Record<string, string> = {
  'cyber-blue': 'linear-gradient(115deg, #04124a 0%, #0a2ea6 42%, #0d47d9 72%, #081c6b 100%)',
  'navy-purple': 'linear-gradient(115deg, #061144 0%, #102a9a 45%, #3b1d8f 78%, #1a0f4c 100%)',
  'electric-cyan': 'linear-gradient(115deg, #04183d 0%, #08388a 45%, #0263b8 78%, #072252 100%)',
  'deep-indigo': 'linear-gradient(115deg, #050d2e 0%, #0f256e 50%, #1e1b6e 85%, #0a143e 100%)',
};

export function HeroSection({ content, forceViewport }: HeroSectionProps) {
  const [videoOpen, setVideoOpen] = useState(false);

  const banner = content.heroBanner;
  if (!banner) return null;

  const showTraining = banner.training.visible;
  const showRepair = banner.repair.visible;
  const showTrustBar = banner.trustBar.visible;

  if (!showTraining && !showRepair && !showTrustBar) return null;

  const visibleServices = [...banner.repair.items]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const visibleTrustItems = [...banner.trustBar.items]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const bothVisible = showTraining && showRepair;
  const design = banner.design;

  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappDefaultMessage
  );
  const repairWhatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    banner.repair.whatsappMessage ||
      `Hello ${content.contact.instituteName}, I would like to enquire about Computer Repair, Sales & Service.`
  );
  const telUrl = buildTelUrl(content.contact.phone);

  const trainingCtaHref = banner.training.primaryCtaLink?.trim()
    ? safeExternalUrl(banner.training.primaryCtaLink, whatsappUrl)
    : whatsappUrl;
  const trainingCtaExternal =
    trainingCtaHref.startsWith('http://') ||
    trainingCtaHref.startsWith('https://') ||
    trainingCtaHref.startsWith('tel:');

  const repairCtaHref = banner.repair.ctaLink?.trim() || '/service';
  const repairCtaExternal =
    repairCtaHref.startsWith('http://') || repairCtaHref.startsWith('https://');

  const introUrl = banner.training.introVideoUrl
    ? safeExternalUrl(banner.training.introVideoUrl, '')
    : '';

  const bgGradient =
    design.gradientPreset === 'cyber-blue' && (design.bgColorStart !== '#04124a' || design.bgColorEnd !== '#0b45d4')
      ? `linear-gradient(115deg, ${design.bgColorStart} 0%, ${design.bgColorEnd} 60%, ${design.bgColorStart} 100%)`
      : GRADIENT_PRESETS[design.gradientPreset] || GRADIENT_PRESETS['cyber-blue'];

  const frameBorderStyle: React.CSSProperties =
    design.frameStyle === 'neon-glow'
      ? {
          border: `1.5px solid ${design.borderColor}aa`,
          boxShadow: `0 0 28px -4px ${design.borderColor}70, inset 0 0 24px -10px ${design.borderColor}66`,
        }
      : design.frameStyle === 'sharp-border'
      ? {
          border: `2px solid ${design.borderColor}`,
          boxShadow: '0 12px 30px -12px rgba(4, 18, 74, 0.55)',
        }
      : {
          border: '1px solid rgba(255,255,255,0.14)',
        };

  const spacingClass =
    design.sectionSpacing === 'compact'
      ? 'py-1.5 md:py-2'
      : design.sectionSpacing === 'spacious'
      ? 'py-4 md:py-5'
      : 'py-2 md:py-3';

  const scaleFactor =
    design.fontSizeScale === 'compact'
      ? 0.92
      : design.fontSizeScale === 'large'
      ? 1.07
      : 1;

  const isCenter = design.textAlign === 'center';

  const isForcedMobile = forceViewport === 'mobile';
  const isForcedDesktop = forceViewport === 'desktop';

  const renderDesktopView = () => (
    <div
      className={
        isForcedDesktop
          ? 'block'
          : isForcedMobile
          ? 'hidden'
          : 'hidden lg:block'
      }
    >
      <div className={`max-w-[1440px] mx-auto px-3 xl:px-4 ${spacingClass}`}>
        {(showTraining || showRepair) && (
          <div
            className="relative rounded-2xl overflow-hidden text-white"
            style={{
              background: bgGradient,
              ...frameBorderStyle,
              color: design.textColor || '#ffffff',
            }}
          >
            {/* Subtle neon corner circuit glow lines (pure CSS, zero blur repaint cost) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 6% 18%, rgba(56,189,248,0.28) 0%, transparent 28%), radial-gradient(circle at 92% 85%, rgba(56,189,248,0.22) 0%, transparent 30%), radial-gradient(circle at 50% 50%, rgba(14,165,233,0.16) 0%, transparent 45%)',
              }}
            />

            <div
              className={`relative z-10 grid items-stretch min-h-[340px] xl:min-h-[365px] ${
                bothVisible ? 'grid-cols-12' : 'grid-cols-1'
              }`}
            >
              {/* LEFT PANEL: KLIK COMPUTER TRAINING */}
              {showTraining && (
                <div
                  className={`relative overflow-hidden flex flex-col justify-between px-7 xl:px-9 py-6 xl:py-7 ${
                    bothVisible ? 'col-span-6' : 'max-w-5xl mx-auto w-full'
                  }`}
                >
                  {/* Training Computer Lab Background Image anchored right */}
                  {banner.training.imageUrl && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-[58%] xl:w-[55%]"
                    >
                      <SafeImage
                        src={banner.training.imageUrl}
                        alt="Klik Computer Training Lab"
                        className="w-full h-full object-cover object-center"
                        priority={!isForcedMobile}
                      />
                      {/* Smooth royal blue gradient blend so text stays razor sharp */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(90deg, #051657 0%, rgba(5,22,87,0.78) 20%, rgba(5,22,87,0.18) 55%, rgba(4,18,74,0.08) 100%)',
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(4,18,74,0.28) 0%, transparent 25%, transparent 78%, rgba(4,18,74,0.52) 100%)',
                        }}
                      />
                    </div>
                  )}

                  {/* Left Panel Typography & CTA Content */}
                  <div
                    className={`relative z-10 flex flex-col justify-between h-full ${
                      isCenter ? 'items-center text-center' : 'items-start text-left'
                    }`}
                  >
                    <div className="max-w-[74%]">
                      <h1
                        className="font-display font-extrabold italic tracking-tight leading-[0.98] drop-shadow-[0_4px_14px_rgba(0,0,0,0.55)]"
                        style={{
                          fontSize: `clamp(2.45rem, ${(3.45 * scaleFactor).toFixed(2)}vw, ${(3.6 * scaleFactor).toFixed(2)}rem)`,
                        }}
                      >
                        <span className="text-white">{banner.training.brandHighlight} </span>
                        <span style={{ color: design.accentColor || '#ffd426' }}>
                          {banner.training.brandRest}
                        </span>
                      </h1>

                      <p
                        className="mt-1.5 font-display font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] tracking-tight leading-snug"
                        style={{
                          fontSize: `clamp(1.02rem, ${(1.32 * scaleFactor).toFixed(2)}vw, ${(1.32 * scaleFactor).toFixed(2)}rem)`,
                        }}
                      >
                        {banner.training.subtitle}
                      </p>

                      {banner.training.highlightPill && (
                        <div
                          className="mt-2.5 inline-flex items-center px-5 py-1.5 rounded-lg font-display font-extrabold text-[#07123d] shadow-[0_6px_18px_rgba(255,212,38,0.42)] tracking-wide"
                          style={{
                            background: `linear-gradient(180deg, ${design.accentColor || '#ffd426'} 0%, #f59e0b 100%)`,
                            fontSize: `clamp(0.9rem, ${(1.12 * scaleFactor).toFixed(2)}vw, ${(1.12 * scaleFactor).toFixed(2)}rem)`,
                          }}
                        >
                          {banner.training.highlightPill}
                        </div>
                      )}

                      {banner.training.highlights.length > 0 && (
                        <ul className="mt-3.5 space-y-1.5">
                          {banner.training.highlights.map((item, idx) => (
                            <li
                              key={`${item}-${idx}`}
                              className="flex items-center gap-2 font-semibold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] text-[14px] xl:text-[15px]"
                            >
                              <CheckCircle2
                                className="w-[18px] h-[18px] shrink-0 fill-[#ffd426] text-[#07123d]"
                                strokeWidth={2.4}
                              />
                              <span className="leading-tight">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <a
                        href={trainingCtaHref}
                        target={trainingCtaExternal ? '_blank' : undefined}
                        rel={trainingCtaExternal ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full font-display font-extrabold text-[#07123d] text-[15px] klik-shine transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shadow-[0_0_20px_rgba(255,212,38,0.5)] border border-yellow-200/80"
                        style={{
                          background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 55%, #f59e0b 100%)`,
                        }}
                      >
                        <span>{banner.training.primaryCtaLabel}</span>
                        <ChevronRight className="w-4 h-4 stroke-[3]" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setVideoOpen(true)}
                        className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-full bg-[#06184c]/85 hover:bg-[#0c2b82] text-white font-display font-semibold text-[14px] border border-sky-300/75 shadow-[0_0_16px_rgba(56,189,248,0.35)] transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                      >
                        <span className="w-6 h-6 rounded-full bg-white text-[#07123d] flex items-center justify-center shrink-0">
                          <Play className="w-3 h-3 fill-[#07123d] ml-0.5" />
                        </span>
                        <span>{banner.training.secondaryCtaLabel}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* RIGHT PANEL: COMPUTER REPAIR, SALES & SERVICE */}
              {showRepair && (
                <div
                  className={`relative overflow-hidden flex flex-col justify-between px-6 xl:px-8 pt-5 pb-4 ${
                    bothVisible ? 'col-span-6' : 'max-w-5xl mx-auto w-full'
                  }`}
                  style={{
                    background:
                      'linear-gradient(135deg, #06278a 0%, #093ec9 48%, #07227a 100%)',
                  }}
                >
                  {/* Diagonal Neon Laser Beam Divider */}
                  {bothVisible && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -bottom-10 -left-[12px] w-[26px] z-20 skew-x-[-14deg]"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.35) 32%, #e0f2fe 50%, rgba(56,189,248,0.75) 62%, transparent 100%)',
                        boxShadow: '0 0 22px 4px rgba(56,189,248,0.75)',
                      }}
                    />
                  )}

                  {/* Subtle glowing tech skyline horizon backdrop */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]"
                    style={{
                      background:
                        'radial-gradient(ellipse 80% 55% at 38% 100%, rgba(56,189,248,0.36) 0%, transparent 70%)',
                    }}
                  />

                  {/* Top Heading */}
                  <div className="relative z-10 text-center">
                    <h2
                      className="font-display font-extrabold tracking-tight leading-[1.06] drop-shadow-[0_3px_10px_rgba(0,0,0,0.45)]"
                      style={{
                        fontSize: `clamp(1.65rem, ${(2.25 * scaleFactor).toFixed(2)}vw, ${(2.35 * scaleFactor).toFixed(2)}rem)`,
                      }}
                    >
                      <span className="text-white">{banner.repair.headingStart} </span>
                      <span
                        className="italic"
                        style={{ color: design.accentColor || '#ffd426' }}
                      >
                        {banner.repair.headingHighlight}
                      </span>
                    </h2>

                    <div className="mt-2 flex items-center justify-center gap-2.5">
                      <span className="hidden xl:block h-[1.5px] w-10 bg-gradient-to-r from-transparent to-[#ffd426]" />
                      <span
                        className="inline-flex items-center px-4 py-1 rounded-full font-display font-extrabold text-[#07123d] text-[13px] xl:text-[14px] shadow-[0_4px_14px_rgba(255,212,38,0.38)]"
                        style={{
                          background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                        }}
                      >
                        {banner.repair.subtitle}
                      </span>
                      <span className="hidden xl:block h-[1.5px] w-10 bg-gradient-to-l from-transparent to-[#ffd426]" />
                    </div>
                  </div>

                  {/* Lower Split: Hardware Studio Visual + Vertical Service Icon List */}
                  <div className="relative z-10 mt-3 flex-1 grid grid-cols-12 gap-3 items-end">
                    {/* Hardware composite studio photo */}
                    <div
                      className={`flex items-end justify-center self-stretch ${
                        visibleServices.length > 0 ? 'col-span-7 xl:col-span-7' : 'col-span-12'
                      }`}
                    >
                      <div className="relative w-full h-full min-h-[205px] xl:min-h-[225px] flex items-end justify-center overflow-hidden rounded-xl">
                        <SafeImage
                          src={banner.repair.imageUrl}
                          alt="Computer repair, desktop PC, laptop, laser printer and CCTV cameras"
                          className="w-full h-full object-contain object-bottom drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
                          priority={!isForcedMobile}
                        />
                        {/* Soft blend on bottom edge so composite melts into floor glow */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-5"
                          style={{
                            background:
                              'linear-gradient(180deg, transparent 0%, rgba(7,34,122,0.45) 100%)',
                          }}
                        />
                      </div>
                    </div>

                    {/* Right Service List with Glowing Blue Circular Badges */}
                    {visibleServices.length > 0 && (
                      <div className="col-span-5 xl:col-span-5 flex flex-col justify-between gap-2 pb-0.5">
                        <ul className="space-y-1.5">
                          {visibleServices.map((svc) => {
                            const Icon = getIconComponent(svc.iconKey);
                            return (
                              <li key={svc.id} className="flex items-center gap-2.5 group">
                                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1d4ed8] border border-sky-200/70 shadow-[0_0_12px_rgba(56,189,248,0.55)] flex items-center justify-center shrink-0">
                                  <Icon className="w-3.5 h-3.5 text-white" />
                                </span>
                                <span className="font-display font-semibold text-[13px] xl:text-[13.5px] text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
                                  {svc.name}
                                </span>
                              </li>
                            );
                          })}
                        </ul>

                        <div className="pt-1.5 flex justify-end">
                          {repairCtaExternal ? (
                            <a
                              href={safeExternalUrl(repairCtaHref, '/service')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full font-display font-extrabold text-[#07123d] text-[13.5px] klik-shine transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shadow-[0_0_18px_rgba(255,212,38,0.48)] border border-yellow-200/80"
                              style={{
                                background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 60%, #f59e0b 100%)`,
                              }}
                            >
                              <span>{banner.repair.ctaLabel}</span>
                              <ChevronRight className="w-4 h-4 stroke-[3]" />
                            </a>
                          ) : (
                            <Link
                              href={repairCtaHref}
                              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full font-display font-extrabold text-[#07123d] text-[13.5px] klik-shine transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shadow-[0_0_18px_rgba(255,212,38,0.48)] border border-yellow-200/80"
                              style={{
                                background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 60%, #f59e0b 100%)`,
                              }}
                            >
                              <span>{banner.repair.ctaLabel}</span>
                              <ChevronRight className="w-4 h-4 stroke-[3]" />
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOTTOM TRUST & CONTACT BAR (Desktop) */}
        {showTrustBar && (
          <div className="mt-2.5 rounded-xl bg-gradient-to-r from-[#06123e] via-[#0b1f66] to-[#06123e] border border-sky-400/35 shadow-lg shadow-blue-950/20 px-4 xl:px-6 py-3 flex items-center justify-between gap-4">
            {visibleTrustItems.length > 0 && (
              <div
                className="flex-1 grid gap-3 items-center"
                style={{
                  gridTemplateColumns: `repeat(${visibleTrustItems.length}, minmax(0, 1fr))`,
                }}
              >
                {visibleTrustItems.map((item, idx) => {
                  const Icon = getIconComponent(item.iconKey);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 min-w-0 ${
                        idx > 0 ? 'border-l border-white/15 pl-4' : ''
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#38bdf8]/25 to-[#1d4ed8]/35 border border-sky-300/45 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#ffd426]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-[13px] xl:text-[14px] text-white leading-tight truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] xl:text-[11.5px] text-blue-100/80 leading-tight truncate">
                          {item.description}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {(banner.trustBar.showWhatsapp || banner.trustBar.showCall) && (
              <div className="flex items-center gap-2.5 shrink-0 border-l border-white/15 pl-4">
                {banner.trustBar.showWhatsapp && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-xs xl:text-[13px] shadow-md transition-transform hover:scale-[1.03] whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{banner.trustBar.whatsappLabel}</span>
                  </a>
                )}
                {banner.trustBar.showCall && (
                  <a
                    href={telUrl}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-display font-extrabold text-[#07123d] text-xs xl:text-[13px] shadow-md transition-transform hover:scale-[1.03] whitespace-nowrap"
                    style={{ backgroundColor: design.accentColor || '#ffd426' }}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{banner.trustBar.callLabel}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderMobileView = () => (
    <div
      className={
        isForcedMobile
          ? 'block'
          : isForcedDesktop
          ? 'hidden'
          : 'lg:hidden'
      }
      style={{ background: bgGradient }}
    >
      <div className="px-3 pt-3 pb-3.5 space-y-2.5 text-white">
        {/* Compact Mobile Heading communicates BOTH businesses on screen 1 */}
        <div className="text-center px-1">
          <div className="font-display font-extrabold text-[clamp(1.25rem,5.2vw,1.6rem)] leading-tight tracking-tight">
            <span>{banner.training.brandHighlight} </span>
            <span style={{ color: design.accentColor || '#ffd426' }}>
              {banner.training.brandRest}
            </span>
          </div>
          <p className="text-[11.5px] sm:text-xs font-medium text-blue-100/95 leading-snug">
            {content.contact.subtitle}
          </p>
        </div>

        {/* Tablet uses balanced 2-column grid; phone stacks compact cards */}
        <div
          className={`grid gap-2.5 ${
            bothVisible && !isForcedMobile ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {/* Compact Card 1: Klik Computer Training */}
          {showTraining && (
            <div
              className="relative rounded-xl overflow-hidden border border-sky-300/45 bg-[#06185b]/85 p-3 shadow-lg"
            >
              {/* Subtle lab image on right half for immediate visual clarity */}
              {banner.training.imageUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[44%] opacity-45"
                >
                  <SafeImage
                    src={banner.training.imageUrl}
                    alt="Computer lab"
                    className="w-full h-full object-cover"
                    priority={true}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#06185b] via-[#06185b]/65 to-transparent" />
                </div>
              )}

              <div className="relative z-10 space-y-2">
                <div>
                  <div className="font-display font-extrabold text-[15px] leading-tight text-white">
                    {banner.training.brandHighlight}{' '}
                    <span style={{ color: design.accentColor || '#ffd426' }}>
                      {banner.training.brandRest}
                    </span>{' '}
                    <span className="text-[12px] font-semibold text-sky-200">Training</span>
                  </div>
                  {banner.training.highlightPill && (
                    <div
                      className="mt-1 inline-flex px-2.5 py-0.5 rounded font-display font-extrabold text-[10.5px] text-[#07123d]"
                      style={{ backgroundColor: design.accentColor || '#ffd426' }}
                    >
                      {banner.training.highlightPill}
                    </div>
                  )}
                </div>

                {banner.training.highlights.length > 0 && (
                  <ul className="grid grid-cols-2 gap-x-2 gap-y-1">
                    {banner.training.highlights.slice(0, 4).map((item, idx) => (
                      <li
                        key={`${item}-${idx}`}
                        className="flex items-start gap-1 text-[11px] font-semibold text-white/95 leading-tight"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#ffd426] shrink-0 mt-[1px]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-center gap-2 pt-0.5">
                  <a
                    href={trainingCtaHref}
                    target={trainingCtaExternal ? '_blank' : undefined}
                    rel={trainingCtaExternal ? 'noopener noreferrer' : undefined}
                    className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-full font-display font-extrabold text-[12px] text-[#07123d] shadow"
                    style={{
                      background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                    }}
                  >
                    <span>{banner.training.primaryCtaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-full bg-white/12 border border-sky-300/60 text-white font-semibold text-[11.5px] cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 fill-white" />
                    <span>Intro Video</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Compact Card 2: Computer Repair, Sales & Service */}
          {showRepair && (
            <div className="relative rounded-xl overflow-hidden border border-sky-300/45 bg-gradient-to-br from-[#072682] to-[#083fc4] p-3 shadow-lg space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-display font-extrabold text-[14.5px] leading-tight text-white">
                    {banner.repair.headingStart}{' '}
                    <span style={{ color: design.accentColor || '#ffd426' }}>
                      {banner.repair.headingHighlight}
                    </span>
                  </h2>
                  <p className="text-[10.5px] text-sky-100/90 leading-tight mt-0.5">
                    {banner.repair.subtitle}
                  </p>
                </div>
                {banner.repair.imageUrl && (
                  <div className="w-[96px] h-[50px] rounded-lg overflow-hidden shrink-0 border border-white/15 bg-[#06185b]">
                    <SafeImage
                      src={banner.repair.imageUrl}
                      alt="Repair, PC, Printer & CCTV"
                      className="w-full h-full object-cover object-center"
                      priority={true}
                    />
                  </div>
                )}
              </div>

              {visibleServices.length > 0 && (
                <ul className="grid grid-cols-2 gap-1.5">
                  {visibleServices.slice(0, 6).map((svc) => {
                    const Icon = getIconComponent(svc.iconKey);
                    return (
                      <li
                        key={svc.id}
                        className="flex items-center gap-1.5 bg-white/10 rounded-lg px-2 py-1.5 min-w-0"
                      >
                        <span className="w-5 h-5 rounded-full bg-sky-500/80 flex items-center justify-center shrink-0">
                          <Icon className="w-3 h-3 text-white" />
                        </span>
                        <span className="text-[10.5px] font-semibold text-white leading-tight truncate">
                          {svc.name}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="flex items-center gap-2 pt-0.5">
                {repairCtaExternal ? (
                  <a
                    href={safeExternalUrl(repairCtaHref, '/service')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-full font-display font-extrabold text-[12px] text-[#07123d] shadow"
                    style={{
                      background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                    }}
                  >
                    <span>{banner.repair.ctaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
                  </a>
                ) : (
                  <Link
                    href={repairCtaHref}
                    className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-full font-display font-extrabold text-[12px] text-[#07123d] shadow"
                    style={{
                      background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                    }}
                  >
                    <span>{banner.repair.ctaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
                  </Link>
                )}
                <a
                  href={repairWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[11.5px] whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Enquire</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Compact Mobile Quick Action Buttons */}
        {showTrustBar && (banner.trustBar.showWhatsapp || banner.trustBar.showCall) && (
          <div className="grid grid-cols-2 gap-2">
            {banner.trustBar.showWhatsapp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-emerald-500 active:bg-emerald-600 text-white font-display font-bold text-xs shadow"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">{banner.trustBar.whatsappLabel}</span>
              </a>
            )}
            {banner.trustBar.showCall && (
              <a
                href={telUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl font-display font-extrabold text-xs text-[#07123d] shadow"
                style={{ backgroundColor: design.accentColor || '#ffd426' }}
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="truncate">{banner.trustBar.callLabel}</span>
              </a>
            )}
          </div>
        )}

        {/* Compact Trust Strip */}
        {showTrustBar && visibleTrustItems.length > 0 && (
          <div className="grid grid-cols-2 gap-1.5 bg-[#06123e]/75 border border-white/15 rounded-xl p-2">
            {visibleTrustItems.map((item) => {
              const Icon = getIconComponent(item.iconKey);
              return (
                <div key={item.id} className="flex items-center gap-1.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-sky-500/25 border border-sky-300/35 flex items-center justify-center shrink-0">
                    <Icon className="w-3 h-3 text-[#ffd426]" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-bold text-white leading-tight truncate">
                      {item.title}
                    </div>
                    <div className="text-[9.5px] text-blue-100/75 leading-tight truncate">
                      {item.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section
      id="home-hero"
      className="relative overflow-hidden bg-gradient-to-b from-[#04103f] via-[#071c68] to-[#0a2278]"
    >
      {renderDesktopView()}
      {renderMobileView()}

      {/* Intro Video Modal */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Klik Computer Introduction"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#081548] rounded-2xl border border-white/20 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h2 className="font-display font-bold text-lg text-white">
                {content.contact.instituteName} — Overview
              </h2>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close video modal"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              {introUrl ? (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                  <iframe
                    src={introUrl}
                    title="Klik Computer Intro Video"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="space-y-4 text-center py-4">
                  <div className="mx-auto w-full max-w-md rounded-xl overflow-hidden border border-white/15 aspect-video">
                    <SafeImage
                      src={banner.training.imageUrl}
                      alt="Klik Computer preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-blue-100 text-sm max-w-md mx-auto leading-relaxed">
                    Add your YouTube embed URL anytime in{' '}
                    <strong className="text-[#ffd426]">
                      Admin → Homepage Design → Intro Video URL
                    </strong>
                    . Message us on WhatsApp for a guided course or service walkthrough.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ffd426] text-[#081548] font-bold text-sm hover:brightness-95"
                    >
                      <span>Enquire on WhatsApp</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setVideoOpen(false);
                        document
                          .getElementById('courses')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-5 py-2.5 rounded-full bg-white/10 text-white font-semibold text-sm hover:bg-white/20 cursor-pointer"
                    >
                      Explore Courses
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
// SECTION END: HERO
