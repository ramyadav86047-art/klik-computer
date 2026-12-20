// SECTION START: FEATURES
// COMPONENT: FeaturesSection
// SECTION ID: features
// ADMIN EDIT PATH: Admin > Features Manager
// CODE EDIT FILE: components/sections/FeaturesSection.tsx
// DATA DEPENDENCIES: content.featuresSection, content.features, content.theme

'use client';

import type { SiteContent } from '@/lib/cms-types';
import { getIconComponent } from '@/lib/icon-map';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface FeaturesSectionProps {
  content: SiteContent;
}

const ACCENT_PALETTE = [
  'from-[#1d4ed8] to-[#0284c7]',
  'from-[#4f46e5] to-[#7c3aed]',
  'from-[#0891b2] to-[#1d4ed8]',
  'from-[#5b21b6] to-[#2563eb]',
];

export function FeaturesSection({ content }: FeaturesSectionProps) {
  if (!content.featuresSection.visible) return null;

  const enabledFeatures = [...content.features]
    .filter((f) => f.enabled)
    .sort((a, b) => a.order - b.order);

  if (enabledFeatures.length === 0) return null;

  return (
    <section
      id="features"
      className="py-10 md:py-14 bg-white border-y border-slate-200/70"
    >
      <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
        <ScrollReveal theme={content.theme} className="text-center max-w-2xl mx-auto mb-8 md:mb-10">
          <div className="flex items-center justify-center gap-4 md:gap-6">
            <span className="h-[2px] flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-[#1d4ed8]/60" />
            <h2 className="font-display font-extrabold text-[clamp(1.6rem,2.7vw,2.2rem)] text-[#081548] tracking-tight text-balance">
              {content.featuresSection.title}
            </h2>
            <span className="h-[2px] flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-[#1d4ed8]/60" />
          </div>
          {content.featuresSection.subtitle && (
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {content.featuresSection.subtitle}
            </p>
          )}
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 items-stretch">
          {enabledFeatures.map((feature, idx) => {
            const Icon = getIconComponent(feature.iconKey);
            const gradient = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];

            return (
              <ScrollReveal
                key={feature.id}
                theme={content.theme}
                delay={Math.min(idx * 0.04, 0.25)}
                className="h-full"
              >
                <article className="group h-full rounded-2xl bg-[#f7f9fe] hover:bg-white border border-slate-200/80 hover:border-[#1d4ed8]/35 p-5 sm:p-6 flex flex-col justify-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-950/8">
                  <div className="flex items-center gap-3.5 mb-3.5">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display font-bold text-base text-[#081548] leading-snug">
                      {feature.title}
                    </h3>
                  </div>

                  {feature.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  )}
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
// SECTION END: FEATURES
