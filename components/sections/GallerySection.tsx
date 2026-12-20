// SECTION START: GALLERY
// COMPONENT: GallerySection
// SECTION ID: gallery
// ADMIN EDIT PATH: Admin > Gallery Manager
// CODE EDIT FILE: components/sections/GallerySection.tsx
// DATA DEPENDENCIES: content.gallerySection, content.gallery, content.theme

'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface GallerySectionProps {
  content: SiteContent;
}

export function GallerySection({ content }: GallerySectionProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleItems = [...content.gallery]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const categories = [
    'All',
    ...Array.from(new Set(visibleItems.map((i) => i.category).filter(Boolean))),
  ];

  const modalItems =
    selectedCategory === 'All'
      ? visibleItems
      : visibleItems.filter((i) => i.category === selectedCategory);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, visibleItems.length]);

  if (!content.gallerySection.visible) return null;

  const previewStrip = visibleItems.slice(0, 4);

  return (
    <ScrollReveal theme={content.theme} className="h-full">
      <div
        id="gallery"
        className="h-full rounded-2xl bg-gradient-to-br from-[#081548] via-[#0e2269] to-[#172e83] text-white p-5 sm:p-6 shadow-lg shadow-blue-950/15 flex flex-col lg:flex-row lg:items-center gap-5"
      >
        {/* Left info block */}
        <div className="lg:w-56 shrink-0 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <Camera className="w-6 h-6 text-[#ffd426]" />
            <h2 className="font-display font-extrabold text-xl sm:text-2xl">
              {content.gallerySection.title}
            </h2>
          </div>
          <p className="text-sm text-blue-100/90 leading-snug">
            {content.gallerySection.subtitle}
          </p>
          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="mt-1 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#ffd426] hover:bg-[#facc15] text-[#081548] font-bold text-xs sm:text-sm transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer klik-shine whitespace-nowrap"
          >
            <span>{content.gallerySection.buttonLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right thumbnail strip */}
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {previewStrip.length === 0 ? (
            <div className="col-span-full py-6 text-center text-blue-100/80 text-sm bg-white/5 rounded-xl border border-white/10">
              No gallery photos published yet. Upload institute photos in Admin → Gallery Manager.
            </div>
          ) : (
            previewStrip.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden border-2 border-white/25 hover:border-[#ffd426] transition-all cursor-pointer bg-[#0a1a56]"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="block text-[11px] font-semibold text-white truncate">
                    {item.title}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* All Photos Grid Modal */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Institute Gallery"
          onClick={() => setShowAllModal(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[88vh] bg-white rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-[#081548] text-white">
              <div>
                <h3 className="font-display font-bold text-lg">
                  {content.gallerySection.title}
                </h3>
                <p className="text-xs text-blue-100/80">
                  {content.gallerySection.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                aria-label="Close gallery"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pt-4 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#081548] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {modalItems.map((item) => {
                const origIdx = visibleItems.findIndex((v) => v.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setShowAllModal(false);
                      setLightboxIdx(origIdx >= 0 ? origIdx : 0);
                    }}
                    className="group text-left rounded-xl overflow-hidden border border-slate-200 bg-slate-50 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] font-medium text-[#1d4ed8]">
                        {item.category}
                      </div>
                      <div className="font-semibold text-sm text-[#081548] truncate">
                        {item.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Viewer */}
      {lightboxIdx !== null && visibleItems[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={visibleItems[lightboxIdx].title}
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + visibleItems.length) % visibleItems.length
                  );
                }}
                className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % visibleItems.length);
                }}
                className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full space-y-3 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-2xl overflow-hidden bg-black/50 max-h-[74vh] flex items-center justify-center border border-white/15">
              <SafeImage
                src={visibleItems[lightboxIdx].imageUrl}
                alt={visibleItems[lightboxIdx].title}
                className="max-h-[72vh] w-auto object-contain mx-auto"
              />
            </div>
            <div className="text-white px-4">
              <h4 className="font-display font-bold text-lg">
                {visibleItems[lightboxIdx].title}
              </h4>
              {visibleItems[lightboxIdx].caption && (
                <p className="text-sm text-slate-300 mt-1 max-w-2xl mx-auto">
                  {visibleItems[lightboxIdx].caption}
                </p>
              )}
              <div className="text-xs text-slate-400 mt-1.5 tabular-nums">
                {lightboxIdx + 1} / {visibleItems.length} ·{' '}
                {visibleItems[lightboxIdx].category}
              </div>
            </div>
          </div>
        </div>
      )}
    </ScrollReveal>
  );
}
// SECTION END: GALLERY
