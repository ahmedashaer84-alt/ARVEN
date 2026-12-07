import { motion } from 'motion/react';
import { DEFAULT_SITE_CONTENT, type SiteContent } from '../data/courses';

interface WhyProgramsSectionProps {
  siteContent?: SiteContent;
}

export function WhyProgramsSection({ siteContent = DEFAULT_SITE_CONTENT }: WhyProgramsSectionProps) {
  return (
    <section
      id="why-programs"
      aria-labelledby="why-programs-heading"
      className="border-y border-white/[0.06] bg-[#0C0F17]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Lead Column */}
          <div className="lg:col-span-5">
            {siteContent.whyKicker && (
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--arven-accent)]" aria-hidden="true" />
                <p className="text-xs font-medium text-[var(--arven-accent)]">
                  {siteContent.whyKicker}
                </p>
              </div>
            )}
            <h2
              id="why-programs-heading"
              className="font-heading mt-4 text-2xl font-bold leading-snug text-[#F8FAFC] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {siteContent.whyHeadline}
            </h2>
            <p className="mt-4 text-sm leading-[1.85] text-[#94A3B8] sm:text-base">
              {siteContent.whyDescription}
            </p>

            {siteContent.whyNote && (
              <div className="mt-8 border-t border-white/[0.08] pt-6">
                <p className="text-xs leading-[1.8] text-[#94A3B8]">{siteContent.whyNote}</p>
              </div>
            )}
          </div>

          {/* Numbered Editorial Pillars (Asymmetric 2x2 hairline grid) */}
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {siteContent.whyPillars.map((pillar, index) => (
              <motion.div
                key={`${pillar.number}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[var(--arven-surface)] p-6"
              >
                <div>
                  <span className="font-heading tabular-nums text-2xl font-bold text-[var(--arven-accent)]">
                    {pillar.number}.
                  </span>
                  <h3 className="font-heading mt-3 text-lg font-bold text-[#F8FAFC]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#94A3B8]">
                    {pillar.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
