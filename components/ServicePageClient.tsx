'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Clock,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { getIconComponent } from '@/lib/icon-map';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  safeExternalUrl,
} from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { HeaderNav } from './sections/HeaderNav';
import { FooterSection } from './sections/FooterSection';

interface ServicePageClientProps {
  initialContent: SiteContent;
  initialCategoryId?: string;
  isPreview?: boolean;
}

export function ServicePageClient({
  initialContent,
  initialCategoryId = 'all',
  isPreview = false,
}: ServicePageClientProps) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategoryId || 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<{
    url: string;
    title: string;
    caption: string;
  } | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Service enquiry form state
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [serviceTopic, setServiceTopic] = useState('Laptop Repair');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    topic: string;
    mobile: string;
  } | null>(null);

  // Real-time live content updates via SSE + visibility refetch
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

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          const next = window.scrollY > 420;
          setShowBackToTop((prev) => (prev === next ? prev : next));
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!initialCategoryId || initialCategoryId === 'all') return;
    const timer = setTimeout(() => {
      document
        .getElementById('service-categories')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
    return () => clearTimeout(timer);
  }, [initialCategoryId]);

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  const services = content.services;
  const enabledCategories = [...services.categories]
    .filter((cat) => cat.enabled)
    .sort((a, b) => a.order - b.order);

  const visibleGallery = [...services.gallery]
    .filter((g) => g.visible)
    .sort((a, b) => a.order - b.order);

  const visibleWhy = services.whyItems.filter((w) => w.enabled);

  const q = searchQuery.trim().toLowerCase();

  const filteredCategories = enabledCategories
    .filter((cat) => selectedCategory === 'all' || cat.id === selectedCategory)
    .map((cat) => {
      const activeItems = [...cat.items]
        .filter((item) => item.enabled)
        .sort((a, b) => a.order - b.order)
        .filter(
          (item) =>
            !q ||
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
        );
      return { ...cat, items: activeItems };
    })
    .filter((cat) => cat.items.length > 0 || (!q && selectedCategory === cat.id));

  const telUrl = buildTelUrl(content.contact.phone);
  const whatsappGeneralUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    `Hello ${content.contact.instituteName}, I would like to enquire about Computer Repair, Sales & Service.`
  );
  const mapsUrl = safeExternalUrl(content.contact.googleMapsUrl);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = customerName.trim();
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    const cleanTopic = serviceTopic.trim();

    if (cleanName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (cleanMobile.length < 10 || cleanMobile.length > 13) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!cleanTopic) {
      setFormError('Please select a service or product category.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: cleanName,
          mobileNumber: mobileNumber.trim(),
          courseName: `Service: ${cleanTopic}`,
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFormError(data.error || 'Unable to submit enquiry. Please try again.');
      } else {
        setSubmittedInfo({
          name: cleanName,
          topic: cleanTopic,
          mobile: mobileNumber.trim(),
        });
        setCustomerName('');
        setMobileNumber('');
        setMessage('');
      }
    } catch {
      setFormError('Network error. Please message us directly on WhatsApp.');
    } finally {
      setSubmitting(false);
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
      {/* Draft Preview Banner */}
      {isPreview && (
        <div className="bg-amber-400 text-[#081548] px-4 py-2 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-center gap-3 z-[60]">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            <span>Draft Preview Mode — Service Page</span>
          </span>
          <Link
            href="/admin"
            className="px-3 py-1 rounded-full bg-[#081548] text-white text-xs hover:bg-[#11329e]"
          >
            Back to Admin
          </Link>
        </div>
      )}

      <HeaderNav content={content} activeSection="service" />

      <main className="flex-1">
        {/* 1. PREMIUM SERVICE HERO BANNER */}
        <section className="relative klik-hero-bg text-white overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 klik-tech-grid opacity-45 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-purple-500/25 blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none"
          />

          <div className="relative z-10 max-w-[1380px] mx-auto px-4 lg:px-6 py-10 md:py-14 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 hover:text-[#ffd426] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to {content.contact.instituteName} Home</span>
                </Link>

                <h1 className="font-display font-extrabold text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] tracking-tight text-balance">
                  {services.pageHeroTitle}
                </h1>

                <p className="font-display font-bold text-lg sm:text-xl text-[#ffd426]">
                  {services.pageHeroSubtitle}
                </p>

                <p className="text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed">
                  {services.pageHeroDescription}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
                  <a
                    href={whatsappGeneralUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-5 sm:px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm shadow-lg klik-shine transition-transform hover:scale-[1.02] text-center leading-tight sm:whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                  <a
                    href={telUrl}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#ffd426] hover:bg-[#facc15] text-[#081548] font-bold text-sm shadow-md transition-transform hover:scale-[1.02] text-center leading-tight sm:whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors text-center leading-tight sm:whitespace-nowrap"
                  >
                    <Navigation className="w-4 h-4 shrink-0" />
                    <span>Get Directions</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white/[0.08] border border-white/20 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-2xl">
                  <div className="text-xs font-semibold text-cyan-200 tracking-wide">
                    {services.pageHeroBadgeText}
                  </div>
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 sm:gap-3 text-sm">
                    {enabledCategories.slice(0, 6).map((cat) => {
                      const CatIcon = getIconComponent(cat.iconKey);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            document
                              .getElementById('service-categories')
                              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="text-left p-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 hover:border-cyan-300/45 transition-all cursor-pointer flex items-center gap-2.5 min-w-0 min-h-[44px]"
                        >
                          <CatIcon className="w-4 h-4 text-[#ffd426] shrink-0" />
                          <span className="font-semibold text-xs text-white leading-snug break-words whitespace-normal min-w-0">
                            {cat.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-blue-100/85">
                    <span>{content.contact.timings}</span>
                    <span className="tabular-nums font-semibold text-[#ffd426]">
                      +91 {content.contact.phone.replace(/\D/g, '').slice(-10)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Real Upright Uploaded Service Banner */}
            {services.pageHeroBannerImage && (
              <div className="rounded-2xl overflow-hidden bg-white p-2 sm:p-3 shadow-2xl border border-white/25">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxUrl({
                      url: services.pageHeroBannerImage,
                      title: 'Klik Computer — Repair, Sales & Service Banner',
                      caption:
                        'We offer same-day on-site computer repair, printers, CCTV cameras, DVR/NVR, HDD storage, monitors, tablets, accessories & cables.',
                    })
                  }
                  className="block w-full overflow-hidden rounded-xl cursor-pointer group"
                >
                  <SafeImage
                    src={services.pageHeroBannerImage}
                    alt="Klik Computer Repair, Sales and Service showcase banner"
                    className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                  />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 2. SERVICE CATEGORIES & PRODUCT CARDS (A–G) */}
        <section id="service-categories" className="py-10 md:py-14 bg-[#f4f7fc]">
          <div className="max-w-[1380px] mx-auto px-4 lg:px-6 space-y-8">
            <ScrollReveal theme={content.theme} className="text-center max-w-2xl mx-auto">
              <div className="flex items-center justify-center gap-4 md:gap-6">
                <span className="h-[2px] flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-[#1d4ed8]/60" />
                <h2 className="font-display font-extrabold text-[clamp(1.6rem,2.8vw,2.25rem)] text-[#081548] tracking-tight text-balance">
                  {services.categoriesSectionTitle}
                </h2>
                <span className="h-[2px] flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-[#1d4ed8]/60" />
              </div>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                {services.categoriesSectionSubtitle}
              </p>
            </ScrollReveal>

            {/* Filter Tabs & Search */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Service Categories"
                className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/90 shadow-sm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-gradient-to-r from-[#081548] to-[#1d4ed8] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#081548] hover:bg-slate-100'
                  }`}
                >
                  All Categories ({enabledCategories.length})
                </button>
                {enabledCategories.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all text-left sm:text-center leading-tight sm:whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#081548] to-[#1d4ed8] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#081548] hover:bg-slate-100'
                      }`}
                    >
                      {cat.code}. {cat.title}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full xl:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search repair, printer, CCTV, RAM..."
                  aria-label="Search services and products"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                />
              </div>
            </div>

            {/* Category Blocks */}
            {filteredCategories.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                <p className="font-semibold text-[#081548]">
                  No matching services or products found.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="text-sm font-bold text-[#1d4ed8] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-10">
                {filteredCategories.map((cat) => {
                  const CatIcon = getIconComponent(cat.iconKey);
                  return (
                    <div
                      key={cat.id}
                      id={cat.id}
                      className="scroll-mt-28 space-y-5"
                    >
                      {/* Category Header Frame */}
                      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div
                            className="w-14 h-14 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-md overflow-hidden"
                            style={{
                              background: `linear-gradient(140deg, ${cat.accentColor}, #081548)`,
                            }}
                          >
                            {cat.imageUrl ? (
                              <SafeImage
                                src={cat.imageUrl}
                                alt={cat.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <CatIcon className="w-7 h-7" />
                            )}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-[#1d4ed8]">
                              Category {cat.code} · {cat.subtitle}
                            </div>
                            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#081548] mt-0.5">
                              {cat.title}
                            </h3>
                            <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
                              {cat.description}
                            </p>
                          </div>
                        </div>

                        <a
                          href={buildWhatsAppUrl(
                            content.contact.whatsappNumber,
                            `Hello ${content.contact.instituteName}, I want to enquire about ${cat.title}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl bg-[#081548] hover:bg-[#11329e] text-white text-xs sm:text-sm font-bold transition-colors text-center leading-tight sm:whitespace-nowrap sm:shrink-0"
                        >
                          <MessageCircle className="w-4 h-4 text-[#ffd426] shrink-0" />
                          <span className="break-words">Ask About {cat.title}</span>
                        </a>
                      </div>

                      {/* Items Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
                        {cat.items.map((item) => {
                          const ItemIcon = getIconComponent(item.iconKey);
                          const waUrl = buildWhatsAppUrl(
                            content.contact.whatsappNumber,
                            item.whatsappMessage ||
                              `Hello ${content.contact.instituteName}, I want to enquire about ${item.name}.`
                          );

                          return (
                            <article
                              key={item.id}
                              className="group rounded-2xl bg-white border border-slate-200/85 hover:border-[#1d4ed8]/40 shadow-xs hover:shadow-lg hover:shadow-blue-950/8 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                            >
                              <div>
                                {item.imageUrl ? (
                                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden border-b border-slate-100">
                                    <SafeImage
                                      src={item.imageUrl}
                                      alt={item.name}
                                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  </div>
                                ) : (
                                  <div
                                    className="px-5 pt-5 pb-3 flex items-center justify-between gap-3"
                                  >
                                    <div
                                      className="w-12 h-12 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105"
                                      style={{
                                        background: `linear-gradient(145deg, ${cat.accentColor}, #081548)`,
                                      }}
                                    >
                                      <ItemIcon className="w-6 h-6" />
                                    </div>
                                    <span className="text-[11px] font-medium text-slate-500">
                                      {item.kind === 'product' ? 'Hardware Product' : 'Technical Service'}
                                    </span>
                                  </div>
                                )}

                                <div className="px-5 pb-4 pt-1 space-y-1.5">
                                  <h4 className="font-display font-bold text-base text-[#081548] leading-snug">
                                    {item.name}
                                  </h4>
                                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                    {item.description}
                                  </p>
                                  {item.availabilityNote && (
                                    <div className="pt-1 text-xs font-semibold text-amber-700">
                                      {item.availabilityNote}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="px-5 pb-5 pt-2">
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-[13px] transition-colors klik-shine whitespace-nowrap"
                                >
                                  <MessageCircle className="w-4 h-4 shrink-0" />
                                  <span>{item.buttonLabel || 'Enquire on WhatsApp'}</span>
                                </a>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 3. PRODUCT & SERVICE IMAGE GALLERY */}
        {visibleGallery.length > 0 && (
          <section className="py-10 md:py-14 bg-[#060f36] text-white">
            <div className="max-w-[1380px] mx-auto px-4 lg:px-6 space-y-7">
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="font-display font-extrabold text-[clamp(1.6rem,2.6vw,2.15rem)]">
                  {services.galleryTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-blue-100/80">
                  {services.gallerySubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {visibleGallery.map((g, idx) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setLightboxUrl({
                        url: g.imageUrl,
                        title: g.title,
                        caption: g.caption,
                      })
                    }
                    className={`group text-left rounded-2xl overflow-hidden bg-white/[0.06] border border-white/15 hover:border-cyan-300/50 transition-all cursor-pointer flex flex-col ${
                      idx === 0 && visibleGallery.length >= 3
                        ? 'md:col-span-3'
                        : ''
                    }`}
                  >
                    <div
                      className={`overflow-hidden bg-white flex items-center justify-center ${
                        idx === 0 && visibleGallery.length >= 3
                          ? 'p-3'
                          : 'aspect-[16/10]'
                      }`}
                    >
                      <SafeImage
                        src={g.imageUrl}
                        alt={g.title}
                        className={`${
                          idx === 0 && visibleGallery.length >= 3
                            ? 'w-full h-auto object-contain'
                            : 'w-full h-full object-cover'
                        } transition-transform duration-300 group-hover:scale-[1.03]`}
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <h3 className="font-display font-bold text-base text-white">
                        {g.title}
                      </h3>
                      <p className="text-xs text-blue-100/80 leading-relaxed">
                        {g.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. WHY CHOOSE US */}
        {visibleWhy.length > 0 && (
          <section className="py-10 md:py-14 bg-white border-b border-slate-200">
            <div className="max-w-[1380px] mx-auto px-4 lg:px-6 space-y-8">
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="font-display font-extrabold text-[clamp(1.6rem,2.6vw,2.15rem)] text-[#081548]">
                  {services.whyTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  {services.whySubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                {visibleWhy.map((item) => {
                  const Icon = getIconComponent(item.iconKey);
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-[#f7f9fe] border border-slate-200/80 p-6 flex flex-col gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1d4ed8] to-[#5b21b6] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-display font-bold text-base text-[#081548]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5. SERVICE ENQUIRY & LOCATION SECTION */}
        <section id="service-enquiry" className="py-10 md:py-14 bg-[#eef3fb]">
          <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="font-display font-extrabold text-[clamp(1.6rem,2.6vw,2.15rem)] text-[#081548]">
                {services.enquiryTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {services.enquirySubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#081548] via-[#0e2269] to-[#2e1065] text-white p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xl">
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display font-extrabold text-2xl">
                      Visit {content.contact.instituteName}
                    </h3>
                    <p className="mt-1 text-sm text-blue-100/85">
                      {content.contact.subtitle}
                    </p>
                  </div>
                  <div className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#ffd426] shrink-0 mt-0.5" />
                      <p className="text-blue-100/90 leading-relaxed">
                        {content.contact.address}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-[#ffd426] shrink-0" />
                      <a
                        href={telUrl}
                        className="font-bold text-white hover:text-[#ffd426] tabular-nums"
                      >
                        +91 {content.contact.phone.replace(/\D/g, '').slice(-10)}
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-[#ffd426] shrink-0" />
                      <span className="text-blue-100/90">{content.contact.timings}</span>
                    </div>
                    {content.contact.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-[#ffd426] shrink-0" />
                        <a
                          href={`mailto:${content.contact.email}`}
                          className="text-blue-100 hover:text-[#ffd426] break-all"
                        >
                          {content.contact.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={telUrl}
                    className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#ffd426] hover:bg-[#facc15] text-[#081548] font-bold text-sm"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 text-white font-bold text-sm"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Get Directions</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6 sm:p-7">
                {submittedInfo ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <h3 className="font-display font-extrabold text-2xl text-[#081548]">
                      Service Enquiry Received!
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md">
                      Thank you, <strong>{submittedInfo.name}</strong>. Your request for{' '}
                      <strong>{submittedInfo.topic}</strong> has been saved. Our team will reach out on{' '}
                      <strong className="tabular-nums">{submittedInfo.mobile}</strong>.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href={buildWhatsAppUrl(
                          content.contact.whatsappNumber,
                          `Hello ${content.contact.instituteName}, my name is ${submittedInfo.name} (${submittedInfo.mobile}). I just submitted a service enquiry for ${submittedInfo.topic}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Continue on WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSubmittedInfo(null)}
                        className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#081548] font-bold text-sm cursor-pointer"
                      >
                        New Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="srv-enq-name"
                          className="block text-sm font-semibold text-[#081548] mb-1.5"
                        >
                          Your Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="srv-enq-name"
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="srv-enq-mobile"
                          className="block text-sm font-semibold text-[#081548] mb-1.5"
                        >
                          Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="srv-enq-mobile"
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          placeholder="e.g. 9876543210"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm tabular-nums focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="srv-enq-topic"
                        className="block text-sm font-semibold text-[#081548] mb-1.5"
                      >
                        Service / Product Needed <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="srv-enq-topic"
                        value={serviceTopic}
                        onChange={(e) => setServiceTopic(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                      >
                        {enabledCategories.map((cat) => (
                          <optgroup key={cat.id} label={`${cat.code}. ${cat.title}`}>
                            {cat.items
                              .filter((i) => i.enabled)
                              .map((item) => (
                                <option key={item.id} value={item.name}>
                                  {item.name}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="srv-enq-message"
                        className="block text-sm font-semibold text-[#081548] mb-1.5"
                      >
                        Issue / Requirement Details
                      </label>
                      <textarea
                        id="srv-enq-message"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe your laptop/PC issue, printer model, CCTV camera count, or part requirement..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8] resize-none"
                      />
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700 font-medium"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#081548] via-[#11329e] to-[#4f46e5] text-white font-display font-bold text-sm sm:text-base shadow-md klik-shine hover:brightness-110 disabled:opacity-60 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>{submitting ? 'Submitting...' : 'Submit Service Enquiry'}</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          content.contact.whatsappNumber,
                          `Hello ${content.contact.instituteName}, I want to enquire about ${serviceTopic}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>WhatsApp Enquiry</span>
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <FooterSection content={content} />

      {/* Back to top */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed right-4 bottom-20 md:bottom-6 z-40 w-11 h-11 rounded-full bg-[#081548] hover:bg-[#11329e] text-white shadow-lg flex items-center justify-center transition-all hover:scale-105 cursor-pointer border border-white/20"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Fixed Mobile Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#081548] border-t border-white/15 grid grid-cols-3 text-white shadow-2xl h-14">
        <a
          href={telUrl}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold active:bg-white/10"
        >
          <Phone className="w-4 h-4 text-[#ffd426]" />
          <span>Call</span>
        </a>
        <a
          href={whatsappGeneralUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold bg-emerald-600/90 active:bg-emerald-700"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold active:bg-white/10"
        >
          <Navigation className="w-4 h-4 text-[#ffd426]" />
          <span>Directions</span>
        </a>
      </div>

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-5xl w-full space-y-3 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-2xl overflow-hidden bg-white p-2 max-h-[75vh] flex items-center justify-center">
              <SafeImage
                src={lightboxUrl.url}
                alt={lightboxUrl.title}
                className="max-h-[72vh] w-auto object-contain mx-auto"
              />
            </div>
            <div className="text-white px-4">
              <h4 className="font-display font-bold text-lg">{lightboxUrl.title}</h4>
              {lightboxUrl.caption && (
                <p className="text-sm text-slate-300 mt-1 max-w-2xl mx-auto">
                  {lightboxUrl.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
