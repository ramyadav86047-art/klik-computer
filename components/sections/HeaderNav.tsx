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
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import type { CourseCategory, NavItem, SiteContent } from '@/lib/cms-types';
import {
  findSectionElement,
  getNavSectionKey,
  getOrderedNavItems,
  SECTION_METADATA,
} from '@/lib/navigation-order';
import { buildTelUrl, buildWhatsAppUrl, safeExternalUrl } from '@/src/config/siteConfig';
import { AnimatedBrandLogo } from '@/components/ui/AnimatedBrandLogo';
import { SocialMediaLinks } from '@/components/ui/SocialMediaLinks';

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

  const visibleNavItems = getOrderedNavItems(content, {
    respectSectionVisibility: true,
  });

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

  const resolveHref = (item: NavItem): string => {
    const key = getNavSectionKey(item);
    if (isHomePage && key) {
      if (key === 'service' && item.href === '/service' && !content.services?.homeSectionVisible) {
        return '/service';
      }
      return `#${SECTION_METADATA[key].canonicalId}`;
    }
    if (item.href.startsWith('/')) return item.href;
    if (isHomePage) return item.href;
    return `/${item.href}`;
  };

  const handleNavClick = (item: NavItem) => {
    setMobileOpen(false);
    setCoursesOpen(false);

    const key = getNavSectionKey(item);
    // On the homepage, clicking any section-backed nav tab scrolls directly to that section
    if (isHomePage && key) {
      const canScrollToService = key !== 'service' || content.services?.homeSectionVisible;
      if (canScrollToService) {
        const el = findSectionElement(key);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.replaceState(null, '', `#${SECTION_METADATA[key].canonicalId}`);
          return;
        }
      }
    }

    if (item.href.startsWith('/')) {
      router.push(item.href);
      return;
    }

    if (isHomePage) {
      const el = findSectionElement(item.href);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    router.push(`/${item.href}`);
  };

  const isNavItemActive = (item: NavItem): boolean => {
    const key = getNavSectionKey(item);
    if (!isHomePage) {
      return item.href.startsWith('/') && pathname === item.href;
    }
    if (key) {
      return (
        activeSection === key ||
        (key === 'home' && (activeSection === '' || activeSection === 'home-hero')) ||
        (key === 'service' && activeSection === 'home-services')
      );
    }
    const targetId = item.href.replace(/^#/, '');
    return activeSection === targetId;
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
            <span className="text-white/75 mr-0.5 whitespace-nowrap">Follow Us:</span>
            <SocialMediaLinks content={content} size="xs" />
          </div>
        </div>
      </div>

      {/* Main Branded Navigation Bar */}
      <div
        className={`relative transition-colors ${
          content.heroBanner?.design?.headerStyle === 'glass-white'
            ? 'bg-gradient-to-r from-[#ebf3ff]/90 via-white/88 to-[#f2ebff]/90 backdrop-blur-md'
            : content.heroBanner?.design?.headerStyle === 'elevated-white'
            ? 'bg-gradient-to-r from-[#e6f0ff] via-[#f8fbff] to-[#ede5ff] shadow-md shadow-blue-950/12'
            : 'bg-gradient-to-r from-[#edf4ff] via-[#f9fbff] to-[#f1ecff]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 lg:px-5 min-h-[60px] py-1.5 sm:py-0 sm:h-[68px] md:h-[74px] flex items-center justify-between gap-2 sm:gap-3 lg:gap-4">
          {/* Brand Logo Lockup */}
          <Link
            href="/"
            onClick={(e) => {
              if (isHomePage) {
                e.preventDefault();
                handleNavClick({ id: 'nav-home', label: 'Home', href: '#home', visible: true, order: 1 });
              }
            }}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial group focus-visible:outline-2 focus-visible:outline-[#11329e] rounded-lg"
          >
            <AnimatedBrandLogo content={content} size="header" />
            <div className="min-w-0 flex flex-col justify-center">
              <div className="font-display font-black uppercase tracking-[0.015em] sm:tracking-[0.03em] text-[clamp(0.98rem,4.35vw,1.68rem)] leading-[1.04] break-words sm:whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]">
                {(() => {
                  const cleanName = content.contact.instituteName
                    .replace(/\bClasses\b/gi, '')
                    .trim();
                  const parts = cleanName.split(/\s+/);
                  if (parts.length >= 2) {
                    return (
                      <>
                        <span className="bg-gradient-to-r from-[#05144a] via-[#0c31b3] to-[#0284c7] bg-clip-text text-transparent">
                          {parts[0]}{' '}
                        </span>
                        <span className="bg-gradient-to-r from-[#1d4ed8] via-[#4f46e5] to-[#9333ea] bg-clip-text text-transparent">
                          {parts.slice(1).join(' ')}
                        </span>
                      </>
                    );
                  }
                  return (
                    <span className="bg-gradient-to-r from-[#05144a] via-[#1d4ed8] to-[#7e22ce] bg-clip-text text-transparent">
                      {cleanName}
                    </span>
                  );
                })()}
              </div>
              <div
                aria-hidden="true"
                className="mt-0.5 h-[2px] w-20 sm:w-32 rounded-full bg-gradient-to-r from-[#1d4ed8] via-[#7c3aed] to-[#ffd426]"
              />
              <div className="block text-[9.5px] min-[380px]:text-[10px] sm:text-[11px] font-bold text-[#0e2fae] leading-[1.2] sm:leading-tight whitespace-normal sm:truncate max-w-full sm:max-w-[330px] xl:max-w-[390px] mt-0.5 tracking-[0.005em]">
                {content.contact.subtitle}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links inside Sleek Frosted Pill Bar */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 rounded-full bg-white/85 border border-blue-200/75 shadow-[0_2px_12px_rgba(13,45,168,0.08)] px-1.5 py-1 shrink-0"
          >
            {visibleNavItems.map((item) => {
              const isActive = isNavItemActive(item);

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
                      onClick={() => handleNavClick(item)}
                      aria-expanded={coursesOpen}
                      className={`px-3 xl:px-3.5 py-1.5 rounded-full text-[13.5px] xl:text-sm font-bold flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#1d4ed8] to-[#6d28d9] text-white shadow-sm'
                          : 'text-[#0b1f66] hover:text-[#1d4ed8] hover:bg-blue-50/90'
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
                      <div className="absolute left-0 top-full pt-2 w-64 z-50">
                        <div className="bg-white rounded-xl border border-blue-100 shadow-xl shadow-blue-950/12 py-2 overflow-hidden">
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

              const finalHref = resolveHref(item);

              return (
                <a
                  key={item.id}
                  href={finalHref}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item);
                  }}
                  className={`relative px-3 xl:px-3.5 py-1.5 rounded-full text-[13.5px] xl:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1d4ed8] to-[#6d28d9] text-white shadow-sm'
                      : 'text-[#0b1f66] hover:text-[#1d4ed8] hover:bg-blue-50/90'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 xl:px-5 py-2.5 rounded-full text-sm font-extrabold text-white bg-gradient-to-r from-[#0e39c6] via-[#4f46e5] to-[#7e22ce] ring-2 ring-[#ffd426]/70 hover:ring-[#ffd426] klik-glow-purple klik-shine transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>{content.navigation.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-blue-200/80 bg-white/90 text-[#081548] shadow-xs flex items-center justify-center hover:bg-blue-50 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Signature Brand Accent Line */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#061448] via-[#1d4ed8] via-55% to-[#7c3aed]"
          style={{
            boxShadow: '0 1px 6px rgba(29, 78, 216, 0.28)',
          }}
        />

        {/* Mobile / Tablet Navigation Drawer */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-out border-t border-slate-100 bg-white ${
            mobileOpen ? 'max-h-[540px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="px-4 py-4 space-y-1.5">
            {visibleNavItems.map((item) => {
              const isActive = isNavItemActive(item);
              return (
                <a
                  key={item.id}
                  href={resolveHref(item)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item);
                  }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1d4ed8] to-[#5b21b6] text-white'
                      : 'text-slate-800 hover:bg-blue-50 hover:text-[#11329e] active:bg-blue-100'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight className={`w-4 h-4 ${isActive ? 'opacity-90' : 'opacity-50'}`} />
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
            <div className="pt-2.5 mt-1 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">Follow Us:</span>
              <SocialMediaLinks content={content} size="sm" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
// SECTION END: HEADER_NAV
