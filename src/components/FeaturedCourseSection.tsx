import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import type { Course } from '../data/courses';
import { CourseCoverArt } from './ArvenArtwork';

interface FeaturedCourseSectionProps {
  course: Course;
  onOpenDetails: (course: Course) => void;
  onOpenRegistration: (course: Course) => void;
}

export function FeaturedCourseSection({
  course,
  onOpenDetails,
  onOpenRegistration,
}: FeaturedCourseSectionProps) {
  return (
    <section
      id="featured-diploma"
      aria-labelledby="featured-diploma-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-xl border border-[#F6D58A]/20 bg-[#111520]"
      >
        <div className="grid items-stretch lg:grid-cols-12">
          {/* Editorial Visual Cover */}
          <div className="group relative lg:col-span-6">
            <CourseCoverArt course={course} className="aspect-[16/10] lg:aspect-auto lg:h-full" />
          </div>

          {/* Editorial Narrative & Key Facts */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div>
              {/* Quiet unboxed metadata line */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#F6D58A]">
                <span>البرنامج الأبرز</span>
                <span className="text-[#F6D58A]/45" aria-hidden="true">
                  ·
                </span>
                <span>{course.category}</span>
                {course.badge && (
                  <>
                    <span className="text-[#F6D58A]/45" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#F8FAFC]">{course.badge}</span>
                  </>
                )}
              </div>

              <h2
                id="featured-diploma-heading"
                dir="ltr"
                className="font-heading mt-3 text-right text-2xl font-bold leading-snug text-[#F8FAFC] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {course.title}
              </h2>

              <p className="mt-4 text-sm leading-[1.8] text-[#94A3B8] sm:text-base">
                {course.description}
              </p>

              {/* Hairline-separated factual metadata strip */}
              <dl className="mt-7 grid grid-cols-1 gap-4 border-y border-white/[0.08] py-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#94A3B8]">المدرب</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#F8FAFC]">{course.instructor}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#94A3B8]">المدة التدريبية</dt>
                  <dd className="tabular-nums mt-1 text-sm font-semibold text-[#F8FAFC]">
                    {course.duration}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#94A3B8]">السعر</dt>
                  <dd className="tabular-nums mt-1 text-sm font-bold text-[#F6D58A]">
                    {course.price}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenDetails(course)}
                className="btn-gold-sweep inline-flex min-h-[46px] whitespace-nowrap shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-6 py-2.5 text-sm font-bold text-[#090B10] transition-colors duration-200 hover:bg-[#FBE2A6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D58A]"
              >
                عرض تفاصيل البرنامج
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenRegistration(course)}
                className="inline-flex min-h-[46px] whitespace-nowrap shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-transparent px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors duration-200 hover:border-[#F6D58A]/50 hover:text-[#F6D58A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D58A]"
              >
                التسجيل في البرنامج
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
