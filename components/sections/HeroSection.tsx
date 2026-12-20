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

  const clampPct = (value: number | undefined, fallback: number) =>
    Math.max(0, Math.min(100, typeof value === 'number' ? value : fallback));
  const alpha = (value: number) => Math.max(0, Math.min(0.96, value)).toFixed(2);

  const trainingImgOpacity = clampPct(banner.training.imageOpacity, 100) / 100;
  const trainingOverlay = clampPct(banner.training.overlayOpacity, 24) / 100;
  const repairImgOpacity = clampPct(banner.repair.imageOpacity, 100) / 100;
  const repairOverlay = clampPct(banner.repair.overlayOpacity, 20) / 100;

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
                      className="pointer-events-none absolute inset-y-0 right-0 w-[68%] xl:w-[66%]"
                    >
                      <SafeImage
                        src={banner.training.imageUrl}
                        alt="Klik Computer Training Lab"
                        className="w-full h-full object-cover object-[center_46%]"
                        style={{ opacity: trainingImgOpacity }}
                        priority={!isForcedMobile}
                      />
                      {/* Smooth royal blue edge blend scaled by Admin overlay slider */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(90deg, #051657 0%, rgba(5,22,87,${alpha(Math.max(0.18, trainingOverlay * 1.45))}) 14%, rgba(5,22,87,${alpha(trainingOverlay * 0.65)}) 36%, rgba(4,18,74,0) 64%)`,
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(180deg, rgba(4,18,74,${alpha(trainingOverlay * 0.4)}) 0%, transparent 24%, transparent 78%, rgba(4,18,74,${alpha(trainingOverlay * 0.55)}) 100%)`,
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
                    <div className="max-w-[78%] xl:max-w-[74%]">
                      <h1
                        className="font-display font-extrabold italic tracking-tight leading-[1.0] drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)]"
                        style={{
                          fontSize: `clamp(2.2rem, ${(3.35 * scaleFactor).toFixed(2)}vw, ${(3.6 * scaleFactor).toFixed(2)}rem)`,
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

                  {/* Full-bleed Hardware Background Image — vivid like reference banner */}
                  {banner.repair.imageUrl && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                    >
                      <SafeImage
                        src={banner.repair.imageUrl}
                        alt="Computer repair, desktop PC, laptop, laser printer and CCTV cameras"
                        className="w-full h-full object-cover object-[left_bottom]"
                        style={{ opacity: repairImgOpacity }}
                        priority={!isForcedMobile}
                      />
                      {/* Subtle top scrim only behind heading; hardware stays vivid */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(180deg, rgba(5,22,87,${alpha(repairOverlay * 1.45)}) 0%, rgba(6,28,108,${alpha(repairOverlay * 0.55)}) 26%, rgba(6,28,108,0) 52%, rgba(5,22,87,${alpha(repairOverlay * 0.25)}) 100%)`,
                        }}
                      />
                      {/* Subtle right-edge scrim only behind service list */}
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(90deg, rgba(5,22,87,0) 0%, rgba(5,22,87,0) 48%, rgba(5,22,87,${alpha(repairOverlay * 1.05)}) 68%, rgba(5,22,87,${alpha(repairOverlay * 2.0)}) 100%)`,
                        }}
                      />
                    </div>
                  )}

                  {/* Subtle glowing tech skyline horizon backdrop */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]"
                    style={{
                      background:
                        'radial-gradient(ellipse 75% 48% at 36% 100%, rgba(56,189,248,0.18) 0%, transparent 72%)',
                    }}
                  />

                  {/* Top Heading */}
                  <div className="relative z-10 text-center">
                    <h2
                      className="font-display font-extrabold tracking-tight leading-[1.06] drop-shadow-[0_3px_12px_rgba(2,10,46,0.85)]"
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
                        className="inline-flex items-center px-4 py-1 rounded-full font-display font-extrabold text-[#07123d] text-[13px] xl:text-[14px] shadow-[0_4px_14px_rgba(255,212,38,0.45)]"
                        style={{
                          background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                        }}
                      >
                        {banner.repair.subtitle}
                      </span>
                      <span className="hidden xl:block h-[1.5px] w-10 bg-gradient-to-l from-transparent to-[#ffd426]" />
                    </div>
                  </div>

                  {/* Lower Split: Full Bright Hardware Showcase + Vertical Service Icon List */}
                  <div className="relative z-10 mt-3 flex-1 grid grid-cols-12 gap-2 items-end">
                    <div
                      className={`self-stretch ${
                        visibleServices.length > 0 ? 'col-span-6 xl:col-span-7' : 'col-span-12'
                      }`}
                    />

                    {/* Right Service List with Glowing Blue Circular Badges */}
                    {visibleServices.length > 0 && (
                      <div className="col-span-6 xl:col-span-5 flex flex-col justify-between gap-2 pb-0.5 pl-1">
                        <ul className="space-y-1.5 rounded-xl bg-[#04144c]/45 backdrop-blur-[2px] border border-sky-300/25 px-2.5 py-2 shadow-[0_4px_18px_rgba(2,10,46,0.38)]">
                          {visibleServices.map((svc) => {
                            const Icon = getIconComponent(svc.iconKey);
                            return (
                              <li key={svc.id} className="flex items-center gap-2 group">
                                <span className="w-6.5 h-6.5 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1d4ed8] border border-sky-200/80 shadow-[0_0_12px_rgba(56,189,248,0.6)] flex items-center justify-center shrink-0">
                                  <Icon className="w-3.5 h-3.5 text-white" />
                                </span>
                                <span className="font-display font-semibold text-[12.5px] xl:text-[13px] text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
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
                        <div className="font-display font-bold text-[12.5px] xl:text-[14px] text-white leading-tight break-words">
                          {item.title}
                        </div>
                        <div className="text-[11px] xl:text-[11.5px] text-blue-100/80 leading-tight break-words">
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
              className="relative rounded-2xl overflow-hidden border border-sky-300/55 bg-[#06185b]/90 p-3.5 sm:p-4 shadow-[0_0_22px_-6px_rgba(56,189,248,0.45)] flex flex-col justify-between"
            >
              {/* Bright lab image on right half controlled by Admin sliders */}
              {banner.training.imageUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[64%] sm:w-[68%]"
                >
                  <SafeImage
                    src={banner.training.imageUrl}
                    alt="Computer lab"
                    className="w-full h-full object-cover object-[center_46%]"
                    style={{ opacity: trainingImgOpacity }}
                    priority={true}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(90deg, #06185b 0%, rgba(6,24,91,${alpha(Math.max(0.28, trainingOverlay * 1.45))}) 32%, rgba(6,24,91,${alpha(trainingOverlay * 0.4)}) 72%, rgba(6,24,91,0.08) 100%)`,
                    }}
                  />
                </div>
              )}

              <div className="relative z-10 space-y-2.5">
                <div>
                  <div className="font-display font-extrabold text-[17px] sm:text-[18px] leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                    {banner.training.brandHighlight}{' '}
                    <span style={{ color: design.accentColor || '#ffd426' }}>
                      {banner.training.brandRest}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs font-semibold text-sky-100/95 leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] mt-0.5 max-w-[85%]">
                    {banner.training.subtitle}
                  </p>
                  {banner.training.highlightPill && (
                    <div
                      className="mt-1.5 inline-flex px-3 py-0.5 rounded-md font-display font-extrabold text-[11px] text-[#07123d] shadow-md"
                      style={{ backgroundColor: design.accentColor || '#ffd426' }}
                    >
                      {banner.training.highlightPill}
                    </div>
                  )}
                </div>

                {banner.training.highlights.length > 0 && (
                  <ul className="grid grid-cols-1 min-[370px]:grid-cols-2 gap-x-2.5 gap-y-1.5">
                    {banner.training.highlights.map((item, idx) => (
                      <li
                        key={`${item}-${idx}`}
                        className="flex items-start gap-1.5 text-[11.5px] font-semibold text-white leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#ffd426] fill-[#ffd426]/20 shrink-0 mt-[2px]" />
                        <span className="break-words">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={trainingCtaHref}
                    target={trainingCtaExternal ? '_blank' : undefined}
                    rel={trainingCtaExternal ? 'noopener noreferrer' : undefined}
                    className="flex-1 min-w-[132px] inline-flex items-center justify-center gap-1 min-h-[42px] px-3.5 py-2 rounded-full font-display font-extrabold text-[12.5px] text-[#07123d] shadow-md text-center leading-tight active:scale-[0.98] transition-transform"
                    style={{
                      background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                    }}
                  >
                    <span>{banner.training.primaryCtaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    className="flex-1 min-w-[124px] inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full bg-[#06184c]/85 border border-sky-300/70 text-white font-semibold text-[12px] cursor-pointer text-center leading-tight active:scale-[0.98] transition-transform"
                  >
                    <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                    <span>{banner.training.secondaryCtaLabel || 'Intro Video'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Compact Card 2: Computer Repair, Sales & Service */}
          {showRepair && (
            <div className="relative rounded-2xl overflow-hidden border border-sky-300/55 bg-[#072682] p-3.5 sm:p-4 shadow-[0_0_22px_-6px_rgba(56,189,248,0.45)] flex flex-col justify-between space-y-2.5">
              {/* Bright background hardware image matching Card 1 & Admin sliders */}
              {banner.repair.imageUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                >
                  <SafeImage
                    src={banner.repair.imageUrl}
                    alt="Repair, PC, Printer & CCTV"
                    className="w-full h-full object-cover object-center"
                    style={{ opacity: repairImgOpacity }}
                    priority={true}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(6,24,91,${alpha(Math.max(0.28, repairOverlay * 1.45))}) 0%, rgba(6,24,91,${alpha(repairOverlay * 0.45)}) 42%, rgba(6,24,91,${alpha(Math.max(0.32, repairOverlay * 1.35))}) 100%)`,
                    }}
                  />
                </div>
              )}

              <div className="relative z-10 min-w-0 space-y-1">
                <h2 className="font-display font-extrabold text-[16.5px] sm:text-[17.5px] leading-snug text-white drop-shadow-[0_2px_8px_rgba(2,10,46,0.9)] break-words">
                  {banner.repair.headingStart}{' '}
                  <span style={{ color: design.accentColor || '#ffd426' }}>
                    {banner.repair.headingHighlight}
                  </span>
                </h2>
                <p className="text-[11px] sm:text-xs font-semibold text-sky-100 leading-snug drop-shadow-[0_1px_4px_rgba(2,10,46,0.9)] break-words">
                  {banner.repair.subtitle}
                </p>
              </div>

              {visibleServices.length > 0 && (
                <ul className="relative z-10 grid grid-cols-1 min-[420px]:grid-cols-2 gap-1.5 sm:gap-2">
                  {visibleServices.map((svc) => {
                    const Icon = getIconComponent(svc.iconKey);
                    return (
                      <li
                        key={svc.id}
                        className="flex items-center gap-2 bg-[#051652]/75 backdrop-blur-[2px] border border-sky-200/25 rounded-xl px-2.5 py-2 min-w-0 min-h-[38px]"
                      >
                        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1d4ed8] border border-sky-200/60 flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </span>
                        <span className="text-[11.5px] sm:text-[12px] font-semibold text-white leading-[1.22] break-words whitespace-normal min-w-0">
                          {svc.name}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="relative z-10 flex flex-wrap items-center gap-2 pt-1">
                {repairCtaExternal ? (
                  <a
                    href={safeExternalUrl(repairCtaHref, '/service')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[132px] inline-flex items-center justify-center gap-1 min-h-[42px] px-3.5 py-2 rounded-full font-display font-extrabold text-[12.5px] text-[#07123d] shadow-md text-center leading-tight active:scale-[0.98] transition-transform"
                    style={{
                      background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                    }}
                  >
                    <span>{banner.repair.ctaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                  </a>
                ) : (
                  <Link
                    href={repairCtaHref}
                    className="flex-1 min-w-[132px] inline-flex items-center justify-center gap-1 min-h-[42px] px-3.5 py-2 rounded-full font-display font-extrabold text-[12.5px] text-[#07123d] shadow-md text-center leading-tight active:scale-[0.98] transition-transform"
                    style={{
                      background: `linear-gradient(180deg, #ffe047 0%, ${design.accentColor || '#ffd426'} 100%)`,
                    }}
                  >
                    <span>{banner.repair.ctaLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                  </Link>
                )}
                <a
                  href={repairWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[112px] inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[12px] text-center leading-tight active:scale-[0.98] transition-transform"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Enquire</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Compact Mobile Quick Action Buttons */}
        {showTrustBar && (banner.trustBar.showWhatsapp || banner.trustBar.showCall) && (
          <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
            {banner.trustBar.showWhatsapp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-emerald-500 active:bg-emerald-600 text-white font-display font-bold text-[12px] leading-tight text-center shadow-md"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="break-words">{banner.trustBar.whatsappLabel}</span>
              </a>
            )}
            {banner.trustBar.showCall && (
              <a
                href={telUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl font-display font-extrabold text-[12px] leading-tight text-center text-[#07123d] shadow-md"
                style={{ backgroundColor: design.accentColor || '#ffd426' }}
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="break-words">{banner.trustBar.callLabel}</span>
              </a>
            )}
          </div>
        )}

        {/* Compact Trust Strip — Zero Truncation */}
        {showTrustBar && visibleTrustItems.length > 0 && (
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 bg-[#06123e]/80 border border-white/15 rounded-xl p-2.5">
            {visibleTrustItems.map((item) => {
              const Icon = getIconComponent(item.iconKey);
              return (
                <div key={item.id} className="flex items-start gap-2 min-w-0">
                  <span className="w-6.5 h-6.5 rounded-full bg-sky-500/25 border border-sky-300/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-[#ffd426]" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-bold text-white leading-tight break-words">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-blue-100/80 leading-tight break-words mt-0.5">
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
