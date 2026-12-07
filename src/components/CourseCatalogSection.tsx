import { motion } from 'motion/react';
import { MessageCircle, Search, X } from 'lucide-react';
import {
  FILTER_TABS,
  type Course,
  type FilterTab,
} from '../data/courses';
import { CourseCoverArt } from './ArvenArtwork';

interface CourseCatalogSectionProps {
  courses: Course[];
  categories: string[];
  activeTab: FilterTab;
  searchQuery: string;
  onTabChange: (tab: FilterTab) => void;
  onSearchChange: (query: string) => void;
  onOpenDetails: (course: Course) => void;
  onOpenRegistration: (course: Course) => void;
  onOpenWhatsApp: (course: Course) => void;
}

/**
 * Computes Bento grid span classes when displaying the complete catalog
 * so Row 1 carries asymmetric flagship weight (7 + 5) followed by balanced rows (4 + 4 + 4).
 */
function getBentoSpanClass(index: number, isFullCatalog: boolean): string {
  if (!isFullCatalog) {
    return '';
  }
  if (index === 0) return 'lg:col-span-7';
  if (index === 1) return 'lg:col-span-5';
  return 'lg:col-span-4';
}

export function CourseCatalogSection({
  courses,
  categories,
  activeTab,
  searchQuery,
  onTabChange,
  onSearchChange,
  onOpenDetails,
  onOpenRegistration,
  onOpenWhatsApp,
}: CourseCatalogSectionProps) {
  const filterTabs = categories.length > 0 ? ['الكل', ...categories] : FILTER_TABS;
  const isFullCatalog = activeTab === 'الكل' && searchQuery.trim() === '';

  const gridContainerClass = isFullCatalog
    ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-12'
    : courses.length === 1
      ? 'grid gap-6 max-w-2xl'
      : courses.length === 2
        ? 'grid gap-6 md:grid-cols-2'
        : 'grid gap-6 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="programs"
      aria-labelledby="programs-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#F6D58A]">دليل البرامج التدريبية</p>
          <h2
            id="programs-heading"
            className="font-heading mt-2 text-2xl font-bold text-[#F8FAFC] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            استكشف البرامج والدبلومات التطبيقية
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            ابحث باسم البرنامج أو المدرب أو المجال، أو صفِّ البرامج حسب المسار الذي ترغب بتطويره.
          </p>
        </div>

        {/* Live Search Field */}
        <div className="w-full lg:max-w-sm">
          <label htmlFor="course-search-input" className="sr-only">
            ابحث في البرامج التدريبية
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              id="course-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث بالبرنامج، المدرب، أو المهارة..."
              className="h-12 w-full rounded-lg border border-white/12 bg-[#111520] pr-10 pl-10 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/70 transition-colors focus:border-[#F6D58A]/70 focus:outline-none"
            />
            {searchQuery.trim() !== '' && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح البحث"
                className="absolute left-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Filter Tabs & Result Count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="تصفية البرامج حسب التصنيف"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111520] p-1"
        >
          {filterTabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onTabChange(tab)}
                className={`min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#F6D58A] sm:text-sm ${
                  isActive
                    ? 'bg-[#F6D58A] text-[#090B10]'
                    : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <p className="tabular-nums text-xs text-[#94A3B8]">
          عرض <span className="font-semibold text-[#F8FAFC]">{courses.length}</span>{' '}
          {courses.length === 1 ? 'برنامج' : 'برامج'}
        </p>
      </div>

      {/* Bento Course Catalog Grid */}
      {courses.length === 0 ? (
        <div className="mt-10 rounded-xl border border-white/[0.08] bg-[#111520] px-6 py-14 text-center">
          <p className="font-heading text-lg font-bold text-[#F8FAFC]">
            لم يتم العثور على برامج مطابقة لبحثك
          </p>
          <p className="mt-2 text-sm text-[#94A3B8]">
            جرّب استخدام كلمات مفتاحية أخرى أو إعادة عرض جميع البرامج المتاحة.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onTabChange('الكل');
            }}
            className="mt-6 inline-flex min-h-[42px] whitespace-nowrap cursor-pointer items-center justify-center rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-5 py-2 text-sm font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A] hover:text-[#090B10]"
          >
            عرض جميع البرامج
          </button>
        </div>
      ) : (
        <div className={`mt-8 ${gridContainerClass}`}>
          {courses.map((course, index) => {
            const isHeroBentoCard = isFullCatalog && index === 0;
            return (
              <motion.article
                key={course.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111520] transition-colors duration-200 hover:border-[#F6D58A]/35 ${getBentoSpanClass(
                  index,
                  isFullCatalog
                )}`}
              >
                {/* Bespoke Distinct Cover Visual */}
                <button
                  type="button"
                  onClick={() => onOpenDetails(course)}
                  aria-label={`عرض تفاصيل ${course.title}`}
                  className="relative block w-full cursor-pointer text-right focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F6D58A]"
                >
                  <CourseCoverArt
                    course={course}
                    className={isHeroBentoCard ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                  />
                </button>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    {/* Zero-pill editorial metadata line */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-[#94A3B8]">
                        <span className="font-medium text-[#F6D58A]">{course.category}</span>
                        {course.badge && (
                          <>
                            <span className="text-[#F6D58A]/45" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-medium text-[#F8FAFC]">{course.badge}</span>
                          </>
                        )}
                      </div>
                      <span className="tabular-nums text-[#94A3B8]/80">{course.code}</span>
                    </div>

                    {/* Title */}
                    <h3
                      dir="ltr"
                      className={`font-heading mt-3 text-right font-bold leading-snug text-[#F8FAFC] transition-colors group-hover:text-[#F6D58A] ${
                        isHeroBentoCard ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenDetails(course)}
                        className="cursor-pointer text-right focus-visible:underline focus-visible:outline-none"
                      >
                        {course.title}
                      </button>
                    </h3>

                    {/* Concise Description */}
                    <p className="mt-2.5 text-sm leading-[1.7] text-[#94A3B8]">
                      {course.description}
                    </p>
                  </div>

                  {/* Metadata Strip & Actions */}
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-y border-white/[0.07] py-3.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-[#94A3B8]">
                        <span className="font-medium text-[#F8FAFC]">{course.instructor}</span>
                        <span className="text-white/25" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums">{course.duration}</span>
                      </div>
                      <span className="tabular-nums text-sm font-bold text-[#F6D58A]">
                        {course.price}
                      </span>
                    </div>

                    {/* Three Functional Actions: Details, Registration, WhatsApp Inquiry */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetails(course)}
                        className="min-h-[40px] flex-1 whitespace-nowrap shrink-0 cursor-pointer rounded-md border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors duration-200 hover:border-[#F6D58A]/45 hover:text-[#F6D58A] focus-visible:outline-2 focus-visible:outline-[#F6D58A]"
                      >
                        التفاصيل
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenRegistration(course)}
                        className="btn-gold-sweep min-h-[40px] flex-1 whitespace-nowrap shrink-0 cursor-pointer rounded-md bg-[#F6D58A] px-3.5 py-2 text-xs font-bold text-[#090B10] transition-colors duration-200 hover:bg-[#FBE2A6] focus-visible:outline-2 focus-visible:outline-[#F6D58A]"
                      >
                        {course.registrationLabel || 'التسجيل'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenWhatsApp(course)}
                        aria-label={`استفسار واتساب حول ${course.title}`}
                        className="inline-flex min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#F6D58A]/25 bg-[#0B0E16] px-3.5 py-2 text-xs font-medium text-[#F6D58A] transition-colors duration-200 hover:border-[#F6D58A] hover:bg-[#F6D58A]/10 focus-visible:outline-2 focus-visible:outline-[#F6D58A]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        واتساب
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
