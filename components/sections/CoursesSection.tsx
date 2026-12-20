// SECTION START: COURSES
// COMPONENT: CoursesSection
// SECTION ID: courses
// ADMIN EDIT PATH: Admin > Course Manager
// CODE EDIT FILE: components/sections/CoursesSection.tsx
// DATA DEPENDENCIES: content.coursesSection, content.courses, content.contact, content.theme

'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import type { CourseCategory, CourseItem, SiteContent } from '@/lib/cms-types';
import { getIconComponent } from '@/lib/icon-map';
import { buildWhatsAppUrl } from '@/src/config/siteConfig';
import { SafeImage } from '@/components/ui/SafeImage';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface CoursesSectionProps {
  content: SiteContent;
  selectedCategory: CourseCategory | 'All';
  onCategoryChange: (category: CourseCategory | 'All') => void;
  onEnquireCourse: (courseName: string) => void;
}

const FILTER_TABS: Array<CourseCategory | 'All'> = [
  'All',
  'Basic Courses',
  'Design & Manufacturing',
  'Advanced Programming',
  'Other Courses',
];

export function CoursesSection({
  content,
  selectedCategory,
  onCategoryChange,
  onEnquireCourse,
}: CoursesSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCourse(null);
    };
    if (activeCourse) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCourse]);

  if (!content.coursesSection.visible) return null;

  const enabledCourses = [...content.courses]
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);

  const filteredCourses = enabledCourses.filter((course) => {
    const matchesCat =
      selectedCategory === 'All' || course.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      course.name.toLowerCase().includes(q) ||
      course.shortLabel.toLowerCase().includes(q) ||
      course.category.toLowerCase().includes(q) ||
      course.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  // In "All" mode with no search, display the flagship 10 featured tiles first (matching reference layout),
  // with an instant toggle to reveal every course across all 4 categories.
  const isDefaultCompact =
    selectedCategory === 'All' && !searchQuery.trim() && !showAll;

  const displayedCourses = isDefaultCompact
    ? filteredCourses.filter((c) => c.featuredOnHome).slice(0, 10)
    : filteredCourses;

  const hiddenCount = filteredCourses.length - displayedCourses.length;

  return (
    <section
      id="courses"
      className="py-10 md:py-14 bg-gradient-to-b from-white via-[#f4f7fc] to-[#eef3fb]"
    >
      <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
        {/* Heading with Flanking Hairlines (exact reference style) */}
        <ScrollReveal theme={content.theme} className="text-center mb-7">
          <div className="flex items-center justify-center gap-3 md:gap-6">
            <span className="hidden sm:block h-[2px] flex-1 max-w-[180px] bg-gradient-to-r from-transparent to-[#1d4ed8]/60" />
            <h2 className="font-display font-extrabold text-[clamp(1.45rem,2.8vw,2.25rem)] text-[#081548] tracking-tight text-balance">
              {content.coursesSection.title}
            </h2>
            <span className="hidden sm:block h-[2px] flex-1 max-w-[180px] bg-gradient-to-l from-transparent to-[#1d4ed8]/60" />
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            {content.coursesSection.subtitle}
          </p>
        </ScrollReveal>

        {/* Interactive Category Filter Bar & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-7">
          <div
            role="tablist"
            aria-label="Course Categories"
            className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/90 shadow-sm"
          >
            {FILTER_TABS.map((tab) => {
              const active = selectedCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onCategoryChange(tab);
                    setShowAll(true);
                  }}
                  className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all text-center leading-tight sm:whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#081548] to-[#1d4ed8] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#081548] hover:bg-slate-100'
                  }`}
                >
                  {tab === 'All' ? 'All Courses' : tab}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses..."
              aria-label="Search courses"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
            />
          </div>
        </div>

        {/* Vibrant Color-Coded Course Tile Grid (matches uploaded reference) */}
        {displayedCourses.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold">No matching courses found.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('All');
              }}
              className="mt-3 text-sm font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
            >
              Show all courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-10 gap-3 md:gap-3.5">
            {displayedCourses.map((course, idx) => {
              const Icon = getIconComponent(course.iconKey);
              return (
                <ScrollReveal
                  key={course.id}
                  theme={content.theme}
                  delay={Math.min(idx * 0.03, 0.25)}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCourse(course)}
                    style={{
                      background: `linear-gradient(155deg, ${course.gradientFrom}, ${course.gradientTo})`,
                    }}
                    className="group relative w-full h-full min-h-[126px] sm:min-h-[132px] rounded-2xl p-3 flex flex-col items-center justify-center text-center text-white shadow-md shadow-slate-900/15 klik-shine klik-card-hover active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd426]"
                  >
                    {course.imageUrl ? (
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/20 mb-2.5 border border-white/25">
                        <SafeImage
                          src={course.imageUrl}
                          alt={course.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-2.5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="w-6 h-6 text-white drop-shadow-sm" />
                      </div>
                    )}

                    <span className="font-display font-bold text-[13px] sm:text-[13.5px] leading-tight text-balance">
                      {course.shortLabel}
                    </span>
                    {course.subLabel && (
                      <span className="mt-0.5 text-[10.5px] font-medium text-white/90 leading-tight">
                        {course.subLabel}
                      </span>
                    )}
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        )}

        {/* Expand / Collapse All 26 Courses Button */}
        {selectedCategory === 'All' && !searchQuery.trim() && (
          <div className="mt-7 flex justify-center">
            {hiddenCount > 0 ? (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-[#1d4ed8]/25 text-[#081548] hover:bg-[#081548] hover:text-white font-semibold text-sm shadow-sm transition-all cursor-pointer klik-shine"
              >
                <span>View All {enabledCourses.length} Courses</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              enabledCourses.length > 10 && (
                <button
                  type="button"
                  onClick={() => setShowAll(false)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>Show Featured 10</span>
                </button>
              )
            )}
          </div>
        )}
      </div>

      {/* Course Details Modal */}
      {activeCourse && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeCourse.name}
          onClick={() => setActiveCourse(null)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header gradient */}
            <div
              style={{
                background: `linear-gradient(120deg, ${activeCourse.gradientFrom}, ${activeCourse.gradientTo})`,
              }}
              className="p-6 text-white relative"
            >
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                aria-label="Close course details"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="text-xs font-medium text-white/85 mb-1">
                {activeCourse.category}
              </div>
              <h3 className="font-display font-extrabold text-2xl pr-10">
                {activeCourse.name}
              </h3>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-white/90">
                <Clock className="w-3.5 h-3.5" />
                <span>{activeCourse.duration}</span>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                {activeCourse.description}
              </p>

              <div>
                <h4 className="font-display font-bold text-sm text-[#081548] mb-2.5">
                  Key Syllabus Topics
                </h4>
                <ul className="space-y-2">
                  {activeCourse.syllabus.map((topic, idx) => (
                    <li
                      key={`${topic}-${idx}`}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#1d4ed8] shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={buildWhatsAppUrl(
                    content.contact.whatsappNumber,
                    `Hello ${content.contact.instituteName}, I would like to enquire about the ${activeCourse.name} course, upcoming batches, and fee details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors klik-shine"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const name = activeCourse.name;
                    setActiveCourse(null);
                    onEnquireCourse(name);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#081548] hover:bg-[#11329e] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  <span>Fill Enquiry Form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
// SECTION END: COURSES
