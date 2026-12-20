// SECTION START: HEADER_NAV
// COMPONENT: HeaderNav
// SECTION ID: site-header
// ADMIN EDIT PATH: Admin > Navigation Editor / Contact Information
// CODE EDIT FILE: components/sections/HeaderNav.tsx
// DATA DEPENDENCIES: content.navigation, content.contact, content.offer, content.courses

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  ChevronDown,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Play,
  Share2,
  X,
} from 'lucide-react';
import type { CourseCategory, SiteContent } from '@/lib/cms-types';
import { buildTelUrl, buildWhatsAppUrl, safeExternalUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';

interface HeaderNavProps {
  content: SiteContent;
  activeSection: string;
  onSelectCourseCategory?: (category: CourseCategory | 'All') => void;
}

const CATEGORIES: CourseCategory[] = [
  'Basic Courses',
  'Design & Manufacturing',
  'Advanced Programming',
  'Other Courses',
];

export function HeaderNav({
  content,
  activeSection,
  onSelectCourseCategory,
}: HeaderNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);

  const offerActive = content.offer.enabled && !content.offer.deleted;

  const visibleNavItems = [...content.navigation.items]
    .filter((item) => {
      if (!item.visible) return false;
      if (item.href === '#offers' && !offerActive) return false;
      if (item.href === '#gallery' && !content.gallerySection.visible) return false;
      if (item.href === '#about' && !content.about.visible) return false;
      return true;
    })
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappDefaultMessage
  );
  const telUrl = buildTelUrl(content.contact.phone);

  const resolveHref = (href: string): string => {
    if (href.startsWith('/')) return href;
    if (isHomePage) return href;
    return `/${href}`;
  };

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    setCoursesOpen(false);

    if (href.startsWith('/')) {
      router.push(href);
      return;
    }

    const id = href.replace('#', '');
    if (isHomePage) {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    router.push(`/${href}`);
  };

  const handleCourseSelect = (cat: CourseCategory | 'All') => {
    setMobileOpen(false);
    setCoursesOpen(false);
    if (isHomePage && onSelectCourseCategory) {
      onSelectCourseCategory(cat);
      document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      router.push('/#courses');
    }
  };

  return (
    <header
      id="site-header"
      className={`sticky top-0 z-50 transition-shadow duration-200 ${
        scrolled ? 'shadow-lg shadow-slate-900/10' : 'shadow-sm'
      }`}
    >
      {/* Top Utility Bar */}
      <div className="bg-[#07123d] text-white/95 text-xs hidden md:block">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-6 h-9 flex items-center justify-between gap-4">
          <a
            href={safeExternalUrl(content.contact.googleMapsUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-[#ffd426] transition-colors truncate max-w-[46%]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#ffd426] shrink-0" />
            <span className="truncate">{content.contact.addressShort}</span>
          </a>

          <a
            href={telUrl}
            className="flex items-center gap-1.5 font-semibold tracking-wide hover:text-[#ffd426] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-3.5 h-3.5 text-[#ffd426] shrink-0" />
            <span>+91 {content.contact.phone.replace(/\D/g, '').slice(-10)}</span>
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-white/75 mr-1 whitespace-nowrap">Follow Us:</span>
            <a
              href={safeExternalUrl(content.contact.socials.youtube)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-6 h-6 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center transition-transform hover:scale-105"
            >
              <Play className="w-3 h-3 fill-white text-white" />
            </a>
            <a
              href={safeExternalUrl(content.contact.socials.facebook)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center transition-transform hover:scale-105"
            >
              <Share2 className="w-3 h-3 text-white" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-6 h-6 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center transition-transform hover:scale-105"
            >
              <MessageCircle className="w-3 h-3 text-white" />
            </a>
            <a
              href={safeExternalUrl(content.contact.socials.google)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Maps"
              className="w-6 h-6 rounded-full bg-white text-[#081548] hover:bg-slate-100 flex items-center justify-center transition-transform hover:scale-105"
            >
              <Globe className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div
        className={`border-b border-slate-200/80 transition-colors ${
          content.heroBanner?.design?.headerStyle === 'glass-white'
            ? 'bg-white/88 backdrop-blur-md'
            : content.heroBanner?.design?.headerStyle === 'elevated-white'
            ? 'bg-white shadow-md shadow-blue-950/10'
            : 'bg-white'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6 h-14 sm:h-16 md:h-[68px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo Lockup */}
          <Link
            href="/"
            onClick={(e) => {
              if (isHomePage) {
                e.preventDefault();
                handleNavClick('#home-hero');
              }
            }}
            className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial group focus-visible:outline-2 focus-visible:outline-[#11329e] rounded-lg"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-[52px] md:h-[52px] rounded-full overflow-hidden border-2 border-[#11329e]/25 shadow-sm shrink-0 bg-white transition-transform group-hover:scale-105">
              <SafeImage
                src={content.contact.logoUrl}
                alt={content.contact.instituteName}
                className="w-full h-full object-cover"
                fallbackLabel="KC"
                priority={true}
                width={52}
                height={52}
              />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold uppercase tracking-[0.03em] text-[clamp(1.08rem,4.4vw,1.62rem)] leading-none whitespace-nowrap">
                {(() => {
                  const cleanName = content.contact.instituteName
                    .replace(/\bClasses\b/gi, '')
                    .trim();
                  const parts = cleanName.split(/\s+/);
                  if (parts.length >= 2) {
                    return (
                      <>
                        <span className="text-[#081548]">{parts[0]} </span>
                        <span className="text-[#1142c8]">{parts.slice(1).join(' ')}</span>
                      </>
                    );
                  }
                  return <span className="text-[#081548]">{cleanName}</span>;
                })()}
              </div>
              <div className="block text-[9.5px] sm:text-[11px] font-semibold text-[#1d4ed8] leading-tight truncate max-w-[235px] sm:max-w-[300px] xl:max-w-[360px] mt-1">
                {content.contact.subtitle}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1.5"
          >
            {visibleNavItems.map((item) => {
              const targetId = item.href.replace('#', '');
              const isRouteActive =
                item.href.startsWith('/') && pathname === item.href;
              const isHashActive =
                isHomePage &&
                !item.href.startsWith('/') &&
                (activeSection === targetId ||
                  (item.href === '#home-hero' && activeSection === ''));
              const isActive = isRouteActive || isHashActive;

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setCoursesOpen(true)}
                    onMouseLeave={() => setCoursesOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.href)}
                      aria-expanded={coursesOpen}
                      className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'text-[#11329e] bg-blue-50'
                          : 'text-slate-700 hover:text-[#11329e] hover:bg-slate-50'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          coursesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {coursesOpen && (
                      <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                        <div className="bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 py-2 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => handleCourseSelect('All')}
                            className="w-full text-left px-4 py-2 text-sm font-semibold text-[#081548] hover:bg-blue-50 hover:text-[#11329e] transition-colors cursor-pointer"
                          >
                            All Computer Courses
                          </button>
                          <div className="h-px bg-slate-100 my-1" />
                          {CATEGORIES.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => handleCourseSelect(cat)}
                              className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#11329e] transition-colors cursor-pointer"
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              const finalHref = resolveHref(item.href);

              return (
                <a
                  key={item.id}
                  href={finalHref}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className={`relative px-3 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1d4ed8] to-[#5b21b6] text-white shadow-sm'
                      : 'text-slate-700 hover:text-[#11329e] hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Menu Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-[#1d4ed8] via-[#4f46e5] to-[#7e22ce] klik-glow-purple klik-shine transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>{content.navigation.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-11 h-11 rounded-xl border border-slate-200 bg-white text-[#081548] flex items-center justify-center hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-out border-t border-slate-100 bg-white ${
            mobileOpen ? 'max-h-[540px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="px-4 py-4 space-y-1.5">
            {visibleNavItems.map((item) => {
              const isRouteActive =
                item.href.startsWith('/') && pathname === item.href;
              return (
                <a
                  key={item.id}
                  href={resolveHref(item.href)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isRouteActive
                      ? 'bg-gradient-to-r from-[#1d4ed8] to-[#5b21b6] text-white'
                      : 'text-slate-800 hover:bg-blue-50 hover:text-[#11329e] active:bg-blue-100'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight className={`w-4 h-4 ${isRouteActive ? 'opacity-90' : 'opacity-50'}`} />
                </a>
              );
            })}
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#1d4ed8] to-[#7e22ce]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{content.navigation.ctaLabel} on WhatsApp</span>
              </a>
              <a
                href={telUrl}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-[#081548] bg-slate-100 hover:bg-slate-200"
              >
                <Phone className="w-4 h-4" />
                <span>Call {content.contact.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
// SECTION END: HEADER_NAV
