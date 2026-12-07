import { ArrowUpLeft, Instagram } from 'lucide-react';
import { REGISTRATION_CONFIG, buildInstagramUrl } from '../config/registration';
import type { SiteSettings } from '../data/courses';
import { ArvenSculptureMark } from './ArvenArtwork';

interface ClosingCtaSectionProps {
  siteSettings: SiteSettings;
  onOpenConsultation: () => void;
}

export function ClosingCtaSection({
  siteSettings,
  onOpenConsultation,
}: ClosingCtaSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="relative overflow-hidden rounded-xl border border-[var(--arven-accent)]/25 bg-[var(--arven-surface)] p-8 sm:p-12 lg:p-14">
        {/* Restrained warm champagne-gold illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[var(--arven-accent-secondary)]/[0.12] blur-[100px]"
        />

        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            {siteSettings.closingKicker && (
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--arven-accent)]" aria-hidden="true" />
                <p className="text-xs font-medium text-[var(--arven-accent)]">
                  {siteSettings.closingKicker}
                </p>
              </div>
            )}
            <h2
              className="font-heading mt-3 text-2xl font-bold leading-snug text-[#F8FAFC] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {siteSettings.closingHeadline}
            </h2>
            <p className="mt-4 text-sm leading-[1.8] text-[#94A3B8] sm:text-base">
              {siteSettings.closingDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#programs"
                className="btn-gold-sweep inline-flex min-h-[48px] whitespace-nowrap shrink-0 items-center justify-center rounded-md bg-[var(--arven-accent)] px-7 py-3 text-sm font-bold text-[#090B10] transition-colors duration-200 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arven-accent)]"
              >
                {siteSettings.closingPrimaryCtaLabel}
              </a>

              <button
                type="button"
                onClick={onOpenConsultation}
                className="inline-flex min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#090B10]/60 px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors duration-200 hover:border-[var(--arven-accent)]/50 hover:text-[var(--arven-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arven-accent)]"
              >
                {siteSettings.heroSecondaryCtaLabel}
              </button>
            </div>
          </div>

          {/* Secondary ARVEN 3D Sculptural Emblem Accent */}
          <div className="hidden shrink-0 lg:block">
            <ArvenSculptureMark className="h-36 w-36 opacity-90" />
          </div>
        </div>
      </div>
    </section>
  );
}

interface SiteFooterProps {
  siteSettings: SiteSettings;
  onOpenAdmin?: () => void;
}

export function SiteFooter({ siteSettings, onOpenAdmin }: SiteFooterProps) {
  const personalHandle =
    siteSettings.instagramPersonal || REGISTRATION_CONFIG.social.personalInstagramHandle;
  const brandHandle =
    siteSettings.instagramBrand || REGISTRATION_CONFIG.social.brandInstagramHandle;
  const personalUrl = buildInstagramUrl(
    personalHandle,
    REGISTRATION_CONFIG.social.personalInstagramUrl
  );
  const brandUrl = buildInstagramUrl(
    brandHandle,
    REGISTRATION_CONFIG.social.brandInstagramUrl
  );

  return (
    <footer className="border-t border-white/[0.08] bg-[#07090D]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          {/* Brand Lockup */}
          <div>
            <a
              href="#home"
              className="font-heading inline-flex items-center gap-2.5 text-lg font-bold text-[#F8FAFC]"
            >
              {siteSettings.logoUrl && (
                <img
                  src={siteSettings.logoUrl}
                  alt={siteSettings.brandName}
                  className="h-7 w-7 rounded object-cover border border-white/10"
                />
              )}
              <span>
                {siteSettings.brandName}
                {siteSettings.brandSubname && (
                  <>
                    {' '}
                    <span className="mx-1.5 font-normal text-[var(--arven-accent)]/70">|</span>{' '}
                    <span className="tracking-[0.14em] text-[var(--arven-accent)]">
                      {siteSettings.brandSubname}
                    </span>
                  </>
                )}
              </span>
            </a>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#94A3B8]">
              {siteSettings.footerTagline}
            </p>
          </div>

          {/* Navigation Mirror */}
          <nav
            aria-label="روابط التذييل"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#94A3B8]"
          >
            <a href="#home" className="whitespace-nowrap transition-colors hover:text-[var(--arven-accent)]">
              الرئيسية
            </a>
            <a href="#programs" className="whitespace-nowrap transition-colors hover:text-[var(--arven-accent)]">
              البرامج التدريبية
            </a>
            <a href="#why-programs" className="whitespace-nowrap transition-colors hover:text-[var(--arven-accent)]">
              لماذا هذه البرامج
            </a>
            <a href="#faq" className="whitespace-nowrap transition-colors hover:text-[var(--arven-accent)]">
              الأسئلة الشائعة
            </a>
          </nav>

          {/* Official Instagram Channels */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={personalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] whitespace-nowrap items-center gap-2 rounded-md border border-white/10 bg-[var(--arven-surface)] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[var(--arven-accent)]/50 hover:text-[var(--arven-accent)]"
            >
              <Instagram className="h-3.5 w-3.5 text-[var(--arven-accent)]" aria-hidden="true" />
              <span dir="ltr">{personalHandle}</span>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
            </a>

            <a
              href={brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] whitespace-nowrap items-center gap-2 rounded-md border border-white/10 bg-[var(--arven-surface)] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[var(--arven-accent)]/50 hover:text-[var(--arven-accent)]"
            >
              <Instagram className="h-3.5 w-3.5 text-[var(--arven-accent)]" aria-hidden="true" />
              <span dir="ltr">{brandHandle}</span>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.06] pt-6 text-center text-xs text-[#94A3B8]/80 sm:flex sm:items-center sm:justify-between sm:text-right">
          <p>{siteSettings.footerCopyright}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4 sm:mt-0 sm:justify-end">
            {siteSettings.footerSubnote && <p>{siteSettings.footerSubnote}</p>}
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="cursor-pointer text-[11px] text-[#94A3B8]/60 transition-colors hover:text-[var(--arven-accent)]"
              >
                إدارة المنصة
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

interface ClosingAndFooterProps {
  siteSettings: SiteSettings;
  onOpenConsultation: () => void;
  onOpenAdmin?: () => void;
}

export function ClosingAndFooter({
  siteSettings,
  onOpenConsultation,
  onOpenAdmin,
}: ClosingAndFooterProps) {
  return (
    <>
      <ClosingCtaSection
        siteSettings={siteSettings}
        onOpenConsultation={onOpenConsultation}
      />
      <SiteFooter siteSettings={siteSettings} onOpenAdmin={onOpenAdmin} />
    </>
  );
}
