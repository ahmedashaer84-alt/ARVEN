import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import {
  DEFAULT_SITE_CONTENT,
  type Course,
  type CourseCategory,
  type SiteContent,
} from '../data/courses';

interface LearningPathSectionProps {
  courses: Course[];
  siteContent?: SiteContent;
  onSelectCourse: (course: Course) => void;
  onExploreCategoryInCatalog: (category: CourseCategory) => void;
}

export function LearningPathSection({
  courses,
  siteContent = DEFAULT_SITE_CONTENT,
  onSelectCourse,
  onExploreCategoryInCatalog,
}: LearningPathSectionProps) {
  const tracks = siteContent.learningPaths.length > 0
    ? siteContent.learningPaths
    : DEFAULT_SITE_CONTENT.learningPaths;

  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>(
    tracks[0]?.category ?? 'الذكاء الاصطناعي'
  );

  useEffect(() => {
    if (!tracks.some((t) => t.category === selectedCategory) && tracks[0]) {
      setSelectedCategory(tracks[0].category);
    }
  }, [tracks, selectedCategory]);

  const activeTrack =
    tracks.find((track) => track.category === selectedCategory) ?? tracks[0];

  if (!activeTrack) return null;

  const orderedByTrack = activeTrack.courseIds
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is Course => Boolean(c));

  const additionalInCategory = courses.filter(
    (c) => c.category === activeTrack.category && !activeTrack.courseIds.includes(c.id)
  );

  const trackCourses = [...orderedByTrack, ...additionalInCategory];

  return (
    <section
      id="learning-path"
      aria-labelledby="learning-path-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Header */}
      <div className="max-w-2xl">
        {siteContent.learningPathKicker && (
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[var(--arven-accent)]" aria-hidden="true" />
            <p className="text-xs font-medium text-[var(--arven-accent)]">
              {siteContent.learningPathKicker}
            </p>
          </div>
        )}
        <h2
          id="learning-path-heading"
          className="font-heading mt-3 text-2xl font-bold text-[#F8FAFC] sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {siteContent.learningPathHeadline}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
          {siteContent.learningPathDescription}
        </p>
      </div>

      {/* Interactive Interest Selector */}
      <div
        role="tablist"
        aria-label="اختر مجال اهتمامك"
        className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {tracks.map((track, idx) => {
          const isSelected = track.category === activeTrack.category;
          return (
            <button
              key={`${track.category}-${idx}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => setSelectedCategory(track.category)}
              className={`group flex min-h-[68px] cursor-pointer flex-col justify-between rounded-xl border p-4 text-right transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--arven-accent)] ${
                isSelected
                  ? 'border-[var(--arven-accent)] bg-[var(--arven-accent)]/12'
                  : 'border-white/[0.08] bg-[var(--arven-surface)] hover:border-[var(--arven-accent)]/35'
              }`}
            >
              <span
                className={`tabular-nums text-xs font-medium ${
                  isSelected ? 'text-[var(--arven-accent)]' : 'text-[#94A3B8]'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span
                className={`font-heading mt-1 whitespace-nowrap text-sm font-bold sm:text-base ${
                  isSelected ? 'text-[#F8FAFC]' : 'text-[#F8FAFC]/85 group-hover:text-[#F8FAFC]'
                }`}
              >
                {track.category}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Path Detail Stage */}
      <motion.div
        key={activeTrack.category}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 rounded-xl border border-white/[0.08] bg-[var(--arven-surface)] p-6 sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Path Overview */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[var(--arven-accent)]">
                {activeTrack.category}
              </p>
              <h3 className="font-heading mt-2 text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                {activeTrack.editorialTitle}
              </h3>
              <p className="mt-3 text-sm leading-[1.8] text-[#94A3B8]">
                {activeTrack.summary}
              </p>

              {activeTrack.focusPoints.length > 0 && (
                <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-5">
                  {activeTrack.focusPoints.map((point, idx) => (
                    <li
                      key={`${point}-${idx}`}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#F8FAFC]/90"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--arven-accent)]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => onExploreCategoryInCatalog(activeTrack.category)}
                className="inline-flex min-h-[42px] whitespace-nowrap cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--arven-accent)] transition-colors hover:text-[#FFF0C2] focus-visible:outline-2 focus-visible:outline-[var(--arven-accent)]"
              >
                تصفية الدليل الكامل حسب «{activeTrack.category}»
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Matching Programs List */}
          <div className="flex flex-col gap-3.5 lg:col-span-7">
            <div className="flex items-center justify-between text-xs text-[#94A3B8]">
              <span>البرامج المتاحة ضمن هذا المسار</span>
              <span className="tabular-nums">
                {trackCourses.length} {trackCourses.length === 1 ? 'برنامج' : 'برامج'}
              </span>
            </div>

            {trackCourses.length === 0 ? (
              <div className="rounded-lg border border-white/[0.08] bg-[#0B0E16] p-6 text-center text-xs text-[#94A3B8]">
                لا توجد برامج منشورة مرتبطة بهذا المسار حالياً.
              </div>
            ) : (
              trackCourses.map((course, idx) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onSelectCourse(course)}
                  className="group flex w-full cursor-pointer flex-col justify-between gap-4 rounded-lg border border-white/[0.08] bg-[#0B0E16] p-5 text-right transition-colors duration-200 hover:border-[var(--arven-accent)]/45 hover:bg-[#131826] focus-visible:outline-2 focus-visible:outline-[var(--arven-accent)] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                      <span className="tabular-nums font-semibold text-[var(--arven-accent)]">
                        الخطوة {idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{course.instructor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.duration}</span>
                    </div>
                    <h4
                      dir="ltr"
                      className="font-heading mt-1.5 text-right text-base font-bold text-[#F8FAFC] transition-colors group-hover:text-[var(--arven-accent)] sm:text-lg"
                    >
                      {course.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/[0.07] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <span className="tabular-nums text-sm font-bold text-[var(--arven-accent)]">
                      {course.price}
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#F8FAFC] transition-colors group-hover:text-[var(--arven-accent)]">
                      عرض التفاصيل
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
