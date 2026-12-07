import { motion } from 'motion/react';
import { ArrowDownLeft, Compass } from 'lucide-react';
import type { Course, CourseCategory, SiteSettings } from '../data/courses';
import { ArvenSculptureMark, CourseCoverArt } from './ArvenArtwork';

interface HeroSectionProps {
  featuredCourse: Course;
  siteSettings: SiteSettings;
  totalCourses: number;
  categoryCounts: Record<CourseCategory, number>;
  onSelectCourse: (course: Course) => void;
  onJumpToCategory: (category: CourseCategory) => void;
  onOpenConsultation: () => void;
}

export function HeroSection({
  featuredCourse,
  siteSettings,
  totalCourses,
  categoryCounts,
  onSelectCourse,
  onJumpToCategory,
  onOpenConsultation,
}: HeroSectionProps) {
  const heroCategories = (siteSettings.categories.length > 0
    ? siteSettings.categories
    : Object.keys(categoryCounts)
  ).slice(0, 4);

  const heroPreviewCourse: Course = siteSettings.heroImageUrl
    ? {
        ...featuredCourse,
        coverImage: siteSettings.heroImageUrl,
        coverImageUrl: siteSettings.heroImageUrl,
        visualKind: 'photo',
      }
    : featuredCourse;

  return (
    <section id="home" className="relative overflow-hidden border-b border-white/[0.06]">
      {/* Subtle architectural champagne-gold ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-1/4 h-[420px] w-[560px] rounded-full bg-[var(--arven-accent-secondary)]/[0.07] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[320px] w-[420px] rounded-full bg-[var(--arven-accent)]/[0.05] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Primary Editorial Narrative (Right Column in RTL) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            {/* Unboxed editorial kicker */}
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-[var(--arven-accent)]" aria-hidden="true" />
              <p className="text-xs font-medium tracking-wide text-[var(--arven-accent)] sm:text-sm">
                {siteSettings.heroBadge}
              </p>
            </div>

            <h1
              className="font-heading text-[clamp(2.2rem,4.1vw,3.65rem)] font-extrabold leading-[1.18] tracking-tight text-[#F8FAFC]"
              style={{ textWrap: 'balance' }}
            >
              {siteSettings.heroHeadline}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-[1.75] text-[#94A3B8] sm:text-lg">
              {siteSettings.heroDescription}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#programs"
                className="btn-gold-sweep inline-flex min-h-[48px] whitespace-nowrap shrink-0 items-center justify-center gap-2 rounded-md bg-[var(--arven-accent)] px-7 py-3 text-sm font-bold text-[#090B10] transition-colors duration-200 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arven-accent)]"
              >
                {siteSettings.heroPrimaryCtaLabel}
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenConsultation}
                className="inline-flex min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-white/15 bg-[var(--arven-surface)]/80 px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors duration-200 hover:border-[var(--arven-accent)]/50 hover:text-[var(--arven-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arven-accent)]"
              >
                <Compass className="h-4 w-4 text-[var(--arven-accent)]" aria-hidden="true" />
                {siteSettings.heroSecondaryCtaLabel}
              </button>
            </div>

            {/* Quiet Factual Academy Scope (strictly grounded in actual seeded programs) */}
            <div className="mt-10 border-t border-white/[0.08] pt-6">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#94A3B8] sm:text-sm">
                <span className="tabular-nums text-[#F8FAFC]">
                  {totalCourses} برامج ودبلومات عملية
                </span>
                <span className="text-[var(--arven-accent)]/45" aria-hidden="true">
                  ·
                </span>
                <span className="tabular-nums">
                  {siteSettings.categories.length} مسارات تخصصية
                </span>
                {siteSettings.heroScopeNote && (
                  <>
                    <span className="text-[var(--arven-accent)]/45" aria-hidden="true">
                      ·
                    </span>
                    <span>{siteSettings.heroScopeNote}</span>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Educational Catalog Preview Stage (Left Column in RTL) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-xl border border-white/[0.09] bg-[var(--arven-surface)] p-5 sm:p-6 lg:col-span-6"
          >
            {/* Top Stage Header + Secondary ARVEN Sculptural Crest */}
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--arven-accent)]">بوابة البرامج التطبيقية</p>
                <p className="mt-0.5 text-sm font-semibold text-[#F8FAFC]">
                  تصفّح المسارات أو ابدأ بالدبلومة المختارة
                </p>
              </div>
              <div className="shrink-0" title={siteSettings.brandSubname || siteSettings.brandName}>
                <ArvenSculptureMark className="h-12 w-12 sm:h-14 sm:w-14" />
              </div>
            </div>

            {/* Flagship Diploma Visual Preview */}
            <button
              type="button"
              onClick={() => onSelectCourse(featuredCourse)}
              className="group relative block w-full cursor-pointer overflow-hidden rounded-lg border border-white/[0.08] text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arven-accent)]"
            >
              <CourseCoverArt course={heroPreviewCourse} className="aspect-[16/9]" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs text-[var(--arven-accent)]">
                  <span>{featuredCourse.category}</span>
                  {featuredCourse.badge && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{featuredCourse.badge}</span>
                    </>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                  <h2
                    dir="ltr"
                    className="font-heading text-right text-base font-bold text-[#F8FAFC] transition-colors group-hover:text-[var(--arven-accent)] sm:text-lg"
                  >
                    {featuredCourse.title}
                  </h2>
                  <span className="tabular-nums text-xs font-semibold text-[var(--arven-accent)]">
                    {featuredCourse.price}
                  </span>
                </div>
              </div>
            </button>

            {/* Interactive Direct Track Jump Index */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {heroCategories.map((category) => {
                const count = categoryCounts[category] ?? 0;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onJumpToCategory(category)}
                    className="group flex min-h-[56px] cursor-pointer flex-col justify-between rounded-md border border-white/[0.07] bg-[#0B0E16] px-3 py-2.5 text-right transition-colors duration-200 hover:border-[var(--arven-accent)]/45 hover:bg-[#141926] focus-visible:outline-2 focus-visible:outline-[var(--arven-accent)]"
                  >
                    <span className="truncate text-xs font-semibold text-[#F8FAFC] transition-colors group-hover:text-[var(--arven-accent)]">
                      {category}
                    </span>
                    <span className="tabular-nums text-[11px] text-[#94A3B8]">
                      {count} {count === 1 ? 'برنامج' : 'برامج'}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
