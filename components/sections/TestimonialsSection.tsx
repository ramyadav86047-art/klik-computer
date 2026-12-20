// SECTION START: TESTIMONIALS
// COMPONENT: TestimonialsSection
// SECTION ID: testimonials
// ADMIN EDIT PATH: Admin > Testimonials Manager
// CODE EDIT FILE: components/sections/TestimonialsSection.tsx
// DATA DEPENDENCIES: content.testimonialsSection, content.testimonials, content.theme

'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Pause,
  Play,
  Quote,
  Star,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface TestimonialsSectionProps {
  content: SiteContent;
}

export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const items = [...content.testimonials]
    .filter((t) => t.visible)
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (!content.testimonialsSection.autoRotate || paused || items.length <= 1) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [content.testimonialsSection.autoRotate, paused, items.length]);

  if (!content.testimonialsSection.visible) return null;

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const active = items[safeIndex];

  return (
    <ScrollReveal theme={content.theme} delay={0.08} className="h-full">
      <div
        id="testimonials"
        className="h-full bg-white rounded-2xl border border-slate-200/80 shadow-md shadow-blue-950/5 p-5 sm:p-6 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Quote className="w-5 h-5 text-[#11329e] shrink-0 fill-[#11329e]/15" />
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#081548] leading-tight break-words">
              {content.testimonialsSection.title}
            </h2>
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume testimonials rotation' : 'Pause testimonials rotation'}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((safeIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous testimonial"
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((safeIndex + 1) % items.length)}
                aria-label="Next testimonial"
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {active ? (
          <div className="flex-1 flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.28 }}
                className="flex flex-col sm:flex-row items-center sm:items-start gap-4 w-full"
              >
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-100 shrink-0 bg-gradient-to-br from-[#081548] to-[#1d4ed8] flex items-center justify-center text-white font-display font-bold text-xl">
                  {active.photoUrl ? (
                    <SafeImage
                      src={active.photoUrl}
                      alt={active.studentName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{active.studentName.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <p className="text-sm text-slate-700 italic leading-relaxed">
                    &ldquo;{active.quote}&rdquo;
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Rated ${active.rating} out of 5`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < active.rating
                              ? 'text-[#eab308] fill-[#ffd426]'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#081548]">
                      - {active.studentName}
                      {active.courseName && (
                        <span className="font-normal text-slate-500">
                          {' '}· {active.courseName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center rounded-xl bg-[#f4f7fc] border border-dashed border-slate-300 p-4 text-center sm:text-left sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white text-[#1d4ed8] flex items-center justify-center shadow-sm mx-auto sm:mx-0 shrink-0">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-semibold text-[#081548]">
                No student testimonials published yet
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Genuine student reviews added via{' '}
                <strong className="text-[#11329e]">Admin → Testimonials Manager</strong>{' '}
                will automatically appear here with slider controls.
              </p>
            </div>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById('contact')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-full bg-[#081548] hover:bg-[#11329e] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              Enquire Now
            </a>
          </div>
        )}

        {items.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`View testimonial ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-6 bg-[#1d4ed8]' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
// SECTION END: TESTIMONIALS
