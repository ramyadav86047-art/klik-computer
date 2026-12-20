'use client';

import { useEffect, useState } from 'react';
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
  const [activeSection, setActiveSection] = useState('home-hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Real-time live content updates via SSE + visibility refetch (no unnecessary background polling)
  useEffect(() => {
    if (isPreview) return;

    const fetchLatest = async () => {
      try {
        const res = await fetch('/api/content/public', { cache: 'no-store' });
        if (!res.ok) return;
        const latest = (await res.json()) as SiteContent;
        setContent((prev) =>
          latest.version !== prev.version || latest.publishedAt !== prev.publishedAt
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

  // Throttled scroll progress indicator + back-to-top + active section tracking
  useEffect(() => {
    const sectionIds = [
      'home-hero',
      'courses',
      'about',
      'offers',
      'gallery',
      'contact',
    ];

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

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            const nextSection = sectionIds[i];
            setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
            break;
          }
        }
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
  }, []);

  const offerActive = content.offer.enabled && !content.offer.deleted;
  const aboutActive = content.about.visible;
  const featuresActive =
    content.featuresSection.visible &&
    content.features.some((f) => f.enabled);
  const aboutOfferCount = [aboutActive, offerActive].filter(Boolean).length;

  // Dynamic responsive grid class so disabling/deleting the 1+1 Offer cleanly
  // eliminates blank space and expands About Us automatically.
  const aboutOfferGridClass =
    aboutOfferCount === 2 ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1';

  const galleryActive = content.gallerySection.visible;
  const testimonialsActive = content.testimonialsSection.visible;

  const telUrl = buildTelUrl(content.contact.phone);
  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappDefaultMessage
  );

  const handleEnquireCourse = (courseName: string) => {
    setPrefilledCourse(courseName);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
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
        <HeroSection content={content} />

        <CoursesSection
          content={content}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onEnquireCourse={handleEnquireCourse}
        />

        {/* Premium Home Showroom: Computer Repair, Sales & Service */}
        <HomeServicesSection content={content} />

        {/* Redesigned Full-Width Our Features Section */}
        {featuresActive && <FeaturesSection content={content} />}

        {/* About & Special 1+1 Offer Band */}
        {aboutOfferCount > 0 && (
          <section className="py-8 md:py-10 bg-[#eef3fb]">
            <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
              <div className={`grid gap-6 items-stretch ${aboutOfferGridClass}`}>
                {aboutActive && (
                  <div className={aboutOfferCount === 2 ? 'lg:col-span-7' : ''}>
                    <AboutSection content={content} />
                  </div>
                )}
                {offerActive && (
                  <div className={aboutOfferCount === 2 ? 'lg:col-span-5' : ''}>
                    <OfferSection content={content} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Social Proof Band: Our Gallery | What Our Students Say */}
        {(galleryActive || testimonialsActive) && (
          <section className="py-4 md:py-6 bg-[#eef3fb]">
            <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
              <div
                className={`grid gap-5 items-stretch ${
                  galleryActive && testimonialsActive
                    ? 'grid-cols-1 lg:grid-cols-12'
                    : 'grid-cols-1'
                }`}
              >
                {galleryActive && (
                  <div
                    className={
                      testimonialsActive ? 'lg:col-span-8' : ''
                    }
                  >
                    <GallerySection content={content} />
                  </div>
                )}
                {testimonialsActive && (
                  <div
                    className={galleryActive ? 'lg:col-span-4' : ''}
                  >
                    <TestimonialsSection content={content} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <ContactSection
          content={content}
          selectedCourse={prefilledCourse}
          onSelectCourse={setPrefilledCourse}
        />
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
