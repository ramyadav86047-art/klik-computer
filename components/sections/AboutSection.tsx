// SECTION START: ABOUT
// COMPONENT: AboutSection
// SECTION ID: about
// ADMIN EDIT PATH: Admin > About Us Editor
// CODE EDIT FILE: components/sections/AboutSection.tsx
// DATA DEPENDENCIES: content.about, content.theme

'use client';

import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface AboutSectionProps {
  content: SiteContent;
}

export function AboutSection({ content }: AboutSectionProps) {
  if (!content.about.visible) return null;

  return (
    <ScrollReveal theme={content.theme} className="h-full">
      <article
        id="about"
        className="h-full bg-white rounded-2xl border border-slate-200/80 shadow-md shadow-blue-950/5 p-5 sm:p-6 flex flex-col justify-between klik-card-hover"
      >
        <div>
          <h2 className="font-display font-extrabold text-xl sm:text-[22px] text-[#081548] tracking-tight">
            {content.about.title}
          </h2>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-7 space-y-2.5">
              {content.about.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm text-slate-600 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="sm:col-span-5 flex justify-center">
              <div className="w-full max-w-[200px] aspect-[4/3] rounded-xl overflow-hidden bg-slate-50">
                <SafeImage
                  src={content.about.imageUrl}
                  alt={content.about.title}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-end justify-between gap-4">
          <ul className="space-y-1.5">
            {content.about.highlights.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="flex items-center gap-2 text-sm font-semibold text-[#081548]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#1d4ed8] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById('contact')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white font-bold text-sm shadow-sm klik-shine hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <span>{content.about.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </article>
    </ScrollReveal>
  );
}
// SECTION END: ABOUT
