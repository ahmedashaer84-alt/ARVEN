import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

import type { SiteSettings } from '../data/courses';

interface NavbarProps {
  siteSettings: SiteSettings;
  onOpenContact: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'الرئيسية' },
  { href: '#programs', label: 'البرامج التدريبية' },
  { href: '#why-programs', label: 'لماذا هذه البرامج' },
  { href: '#faq', label: 'الأسئلة الشائعة' },
];

export function Navbar({ siteSettings, onOpenContact }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      {/* 1. Slim Announcement Bar (scrolls naturally to preserve mobile sticky viewport cap) */}
      {siteSettings.announcementEnabled && siteSettings.announcementText && (
        <div className="border-b border-[#F6D58A]/15 bg-[#0D1018]">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2 text-center text-xs text-[#94A3B8] sm:px-6 lg:px-8">
            <span className="truncate">{siteSettings.announcementText}</span>
            {siteSettings.announcementLinkText && siteSettings.announcementLinkHref && (
              <>
                <span className="hidden text-[#F6D58A]/40 sm:inline" aria-hidden="true">
                  ·
                </span>
                <a
                  href={siteSettings.announcementLinkHref}
                  className="hidden whitespace-nowrap font-medium text-[#F6D58A] transition-colors hover:text-[#FFF0C2] sm:inline"
                >
                  {siteSettings.announcementLinkText}
                </a>
              </>
            )}
          </div>
        </div>
      )}

      {/* 2. Primary Sticky Navigation — Strictly 3 Zones */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[var(--arven-bg)]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            className="font-heading inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-[#F8FAFC] transition-colors hover:text-[var(--arven-accent)] sm:text-lg"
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
                  <span className="mx-1.5 text-[var(--arven-accent)]/70 font-normal">|</span>{' '}
                  <span className="tracking-[0.14em] text-[var(--arven-accent)]">
                    {siteSettings.brandSubname}
                  </span>
                </>
              )}
            </span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative whitespace-nowrap shrink-0 py-1 text-sm font-medium text-[#94A3B8] transition-colors duration-200 hover:text-[#F8FAFC] focus-visible:text-[#F6D58A] focus-visible:outline-none"
              >
                {link.label}
                <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-[#F6D58A] transition-transform duration-200 group-hover:scale-x-100" />
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Contact CTA + Mobile Drawer Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onOpenContact}
              className="btn-gold-sweep hidden min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-5 py-2 text-xs font-semibold text-[#F6D58A] transition-colors duration-200 hover:border-[#F6D58A] hover:bg-[#F6D58A] hover:text-[#090B10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D58A] md:inline-flex"
            >
              تواصل معنا
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#111520] text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/40 hover:text-[#F6D58A] focus-visible:outline-2 focus-visible:outline-[#F6D58A] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div
            id="mobile-navigation-drawer"
            className="border-t border-white/[0.08] bg-[#0D1019] px-4 pb-6 pt-4 md:hidden"
          >
            <nav aria-label="التنقل على الهاتف" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-white/[0.04] hover:text-[#F6D58A]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenContact();
                }}
                className="btn-gold-sweep flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-semibold text-[#090B10] transition-colors hover:bg-[#FDE6AF]"
              >
                تواصل معنا
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
