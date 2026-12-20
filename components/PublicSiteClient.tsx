'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  Eye,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import type { CourseCategory, SiteContent } from '@/lib/cms-types';
import {
  findSectionElement,
  getOrderedPageSections,
  isPageSectionVisible,
  type PageSectionKey,
  SECTION_METADATA,
} from '@/lib/navigation-order';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  safeExternalUrl,
} from '@/src/config/siteConfig';
import { HeaderNav } from './sections/HeaderNav';
import { MovingOfferBanner } from './sections/MovingOfferBanner';
import { AdmissionOfferPopup } from './sections/AdmissionOfferPopup';
import { HeroSection } from './sections/HeroSection';
import { CoursesSection } from './sections/CoursesSection';
import { HomeServicesSection } from './sections/HomeServicesSection';
import { AboutSection } from './sections/AboutSection';
import { OfferSection } from './sections/OfferSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { GallerySection } from './sections/GallerySection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { ContactSection } from './sections/ContactSection';
import { FooterSection } from './sections/FooterSection';

interface PublicSiteClientProps {
  initialContent: SiteContent;
  isPreview?: boolean;
}

export function PublicSiteClient({
  initialContent,
  isPreview = false,
}: PublicSiteClientProps) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'All'>('All');
  const [prefilledCourse, setPrefilledCourse] = useState('');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Single source of truth: page section order always mirrors the Navigation Manager
  const orderedSections = useMemo(
    () => getOrderedPageSections(content),
    [content]
  );

  // Real-time live content updates via SSE + visibility refetch (no unnecessary background polling)
  useEffect(() => {
    if (isPreview) return;

    const fetchLatest = async () => {
      try {
        const res = await fetch('/api/content/public', { cache: 'no-store' });
        if (!res.ok) return;
        const latest = (await res.json()) as SiteContent;
        setContent((prev) =>
          latest.version !== prev.version ||
          latest.publishedAt !== prev.publishedAt ||
          latest.updatedAt !== prev.updatedAt
            ? latest
            : prev
        );
      } catch {
        // Ignore transient network errors
      }
    };

    const source = new EventSource('/api/content/stream');
    source.addEventListener('published', () => {
      void fetchLatest();
    });

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchLatest();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      source.close();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isPreview]);

  // Apply dynamic document title from SEO settings when published updates arrive
  useEffect(() => {
    if (content.seo?.title) {
      document.title = content.seo.title;
    }
  }, [content.seo?.title]);

  // Support direct hash links on initial load or when hash changes (e.g., /#offers, /#service)
  useEffect(() => {
    const scrollToCurrentHash = () => {
      const hash = window.location.hash;
      if (!hash || hash === '#') return;
      const el = findSectionElement(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const timer = window.setTimeout(scrollToCurrentHash, 120);
    window.addEventListener('hashchange', scrollToCurrentHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', scrollToCurrentHash);
    };
  }, [orderedSections]);

  // Throttled scroll progress indicator + back-to-top + dynamic active section tracking
  useEffect(() => {
    const visibleSectionKeys = orderedSections.filter((key) =>
      isPageSectionVisible(key, content)
    );

    let rafId = 0;
    const updateScrollState = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress =
        docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 200) / 2) : 0;
      setScrollProgress((prev) => (prev === nextProgress ? prev : nextProgress));
      const nextTop = scrollTop > 420;
      setShowBackToTop((prev) => (prev === nextTop ? prev : nextTop));

      // Evaluate sections in their ACTUAL published top-to-bottom order
      let currentKey: PageSectionKey | null = visibleSectionKeys[0] || null;
      const threshold = window.innerWidth >= 768 ? 165 : 130;

      for (const key of visibleSectionKeys) {
        const meta = SECTION_METADATA[key];
        const el =
          document.getElementById(meta.canonicalId) ||
          meta.legacyIds.map((id) => document.getElementById(id)).find(Boolean) ||
          null;
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            currentKey = key;
          }
        }
      }

      if (currentKey) {
        setActiveSection((prev) => (prev === currentKey ? prev : currentKey));
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [orderedSections, content]);

  const featuresActive =
    content.featuresSection.visible &&
    content.features.some((f) => f.enabled);
  const galleryActive = content.gallerySection.visible;
  const testimonialsActive = content.testimonialsSection.visible;

  const telUrl = buildTelUrl(content.contact.phone);
  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappDefaultMessage
  );

  const handleEnquireCourse = (courseName: string) => {
    setPrefilledCourse(courseName);
    findSectionElement('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /**
   * Render each complete section by its stable canonical key.
   * Wrapping each slot with its stable canonical DOM `id` ensures direct links,
   * scroll targets, and vertical DOM order always stay 100% synchronized.
   */
  const renderSection = (key: PageSectionKey) => {
    switch (key) {
      case 'home':
        if (content.hero.visible === false) return null;
        return (
          <div
            id="home"
            data-section-key="home"
            className="klik-section-anchor"
          >
            <HeroSection content={content} />
          </div>
        );

      case 'courses':
        if (!content.coursesSection.visible) return null;
        return (
          <div
            data-section-key="courses"
            className="klik-section-anchor"
          >
            <CoursesSection
              content={content}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              onEnquireCourse={handleEnquireCourse}
            />
          </div>
        );

      case 'service':
        if (!content.services?.homeSectionVisible) return null;
        return (
          <div
            id="service"
            data-section-key="service"
            className="klik-section-anchor"
          >
            <HomeServicesSection content={content} />
            {featuresActive && <FeaturesSection content={content} />}
          </div>
        );

      case 'about':
        if (!content.about.visible) return null;
        return (
          <section
            data-section-key="about"
            className="py-8 md:py-10 bg-[#eef3fb] klik-section-anchor"
          >
            <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
              <AboutSection content={content} />
            </div>
          </section>
        );

      case 'offers':
        if (!content.offer.enabled || content.offer.deleted) return null;
        return (
          <section
            data-section-key="offers"
            className="py-8 md:py-10 bg-[#eef3fb] klik-section-anchor"
          >
            <div className="max-w-[920px] mx-auto px-4 lg:px-6">
              <OfferSection content={content} />
            </div>
          </section>
        );

      case 'gallery':
        if (!galleryActive && !testimonialsActive) return null;
        return (
          <section
            data-section-key="gallery"
            className="py-6 md:py-8 bg-[#eef3fb] klik-section-anchor"
          >
            <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
              <div
                className={`grid gap-5 items-stretch ${
                  galleryActive && testimonialsActive
                    ? 'grid-cols-1 lg:grid-cols-12'
                    : 'grid-cols-1'
                }`}
              >
                {galleryActive && (
                  <div className={testimonialsActive ? 'lg:col-span-8' : ''}>
                    <GallerySection content={content} />
                  </div>
                )}
                {testimonialsActive && (
                  <div className={galleryActive ? 'lg:col-span-4' : ''}>
                    <TestimonialsSection content={content} />
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      case 'contact':
        return (
          <div
            data-section-key="contact"
            className="klik-section-anchor"
          >
            <ContactSection
              content={content}
              selectedCourse={prefilledCourse}
              onSelectCourse={setPrefilledCourse}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      data-anim-enabled={String(content.theme.animationsEnabled)}
      data-shine-enabled={String(content.theme.shineEffectsEnabled)}
      data-bg-effects={String(content.theme.backgroundEffectsEnabled)}
      data-hover-enabled={String(content.theme.hoverEffectsEnabled)}
      data-anim-intensity={content.theme.animationIntensity}
      data-anim-speed={content.theme.transitionSpeed}
      className="min-h-screen flex flex-col bg-[#f4f7fc]"
    >
      {/* Thin Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-[#ffd426] via-[#1b6dff] to-[#7c3aed] z-[60] pointer-events-none transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Draft Preview Mode Banner */}
      {isPreview && (
        <div className="bg-amber-400 text-[#081548] px-4 py-2 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-center gap-3 z-[60]">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            <span>Draft Preview Mode — Unpublished edits are visible only to you.</span>
          </span>
          <Link
            href="/admin"
            className="px-3 py-1 rounded-full bg-[#081548] text-white text-xs hover:bg-[#11329e]"
          >
            Back to Admin
          </Link>
        </div>
      )}

      <HeaderNav
        content={content}
        activeSection={activeSection}
        onSelectCourseCategory={setSelectedCategory}
      />

      <MovingOfferBanner content={content} ignoreSchedule={isPreview} />

      <main className="flex-1">
        {orderedSections.map((key) => (
          <Fragment key={key}>{renderSection(key)}</Fragment>
        ))}
      </main>

      <FooterSection content={content} />

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed right-4 bottom-20 md:bottom-6 z-40 w-11 h-11 rounded-full bg-[#081548] hover:bg-[#11329e] text-white shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer border border-white/20"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Fixed Mobile Action Bar (matches uploaded mobile mockup, compact height <= 15% cap) */}
      <div className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#081548] border-t border-white/15 grid grid-cols-3 text-white shadow-2xl h-14">
        <a
          href={telUrl}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold active:bg-white/10"
        >
          <Phone className="w-4 h-4 text-[#ffd426]" />
          <span>Call</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold bg-emerald-600/90 active:bg-emerald-700"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
        <a
          href={safeExternalUrl(content.contact.googleMapsUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold active:bg-white/10"
        >
          <Navigation className="w-4 h-4 text-[#ffd426]" />
          <span>Directions</span>
        </a>
      </div>

      {/* Automatic Admission Offer Popup */}
      <AdmissionOfferPopup
        content={content}
        disabledInPreview={isPreview}
      />
    </div>
  );
}
