import { ArrowDown, ArrowUp, Check, Eye, EyeOff, LayoutTemplate } from 'lucide-react';
import type { SiteSettings } from '../../data/courses';
import { ImageUploadField } from './ImageUploadField';

interface AdminHomepageTabProps {
  draftSettings: SiteSettings;
  onChange: (next: SiteSettings) => void;
  saving: boolean;
  hasUnsavedChanges: boolean;
  onPreview: () => void;
  onSave: () => Promise<void>;
}

export function AdminHomepageTab({
  draftSettings,
  onChange,
  saving,
  hasUnsavedChanges,
  onPreview,
  onSave,
}: AdminHomepageTabProps) {
  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draftSettings.homeSections.length) return;
    const next = [...draftSettings.homeSections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ ...draftSettings, homeSections: next });
  };

  const toggleSectionVisibility = (index: number) => {
    const next = draftSettings.homeSections.map((sec, i) =>
      i === index ? { ...sec, visible: !sec.visible } : sec
    );
    onChange({ ...draftSettings, homeSections: next });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111520] p-5">
        <div>
          <h2 className="font-heading text-base font-bold text-[#F8FAFC]">
            محرر الواجهة الرئيسية والأقسام
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            عدّل نصوص الواجهة، الشريط الإعلاني، صورة العرض، ورتّب أو أخفِ أقسام الصفحة ثم عاينها قبل النشر.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#0B0E16] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            معاينة قبل النشر
          </button>
          <button
            type="button"
            disabled={saving || !hasUnsavedChanges}
            onClick={onSave}
            className="btn-gold-sweep inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md bg-[#F6D58A] px-5 py-2 text-xs font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {saving ? 'جارٍ الحفظ...' : 'حفظ ونشر الواجهة'}
          </button>
        </div>
      </div>

      {/* 1. Hero Section Editor */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-5">
        <div className="border-b border-white/[0.08] pb-3">
          <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
            1. القسم الافتتاحي (Hero)
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              الشريط التعريفي العلوي (Badge)
            </label>
            <input
              type="text"
              value={draftSettings.heroBadge}
              onChange={(e) => onChange({ ...draftSettings, heroBadge: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              سطر الإشراف السفلي
            </label>
            <input
              type="text"
              value={draftSettings.heroScopeNote}
              onChange={(e) => onChange({ ...draftSettings, heroScopeNote: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            العنوان الرئيسي (H1)
          </label>
          <input
            type="text"
            value={draftSettings.heroHeadline}
            onChange={(e) => onChange({ ...draftSettings, heroHeadline: e.target.value })}
            className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            الوصف التمهيدي
          </label>
          <textarea
            rows={3}
            value={draftSettings.heroDescription}
            onChange={(e) => onChange({ ...draftSettings, heroDescription: e.target.value })}
            className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3.5 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              نص الزر الأساسي
            </label>
            <input
              type="text"
              value={draftSettings.heroPrimaryCtaLabel}
              onChange={(e) =>
                onChange({ ...draftSettings, heroPrimaryCtaLabel: e.target.value })
              }
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              نص زر الاستشارة الثانوي
            </label>
            <input
              type="text"
              value={draftSettings.heroSecondaryCtaLabel}
              onChange={(e) =>
                onChange({ ...draftSettings, heroSecondaryCtaLabel: e.target.value })
              }
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>

        <ImageUploadField
          label="صورة عرض مخصصة للواجهة الرئيسية (اختياري)"
          helperText="إذا تركت هذا الحقل فارغاً، فسيعرض القسم تلقائياً غلاف الدبلومة المختارة."
          value={draftSettings.heroImageUrl}
          folder="hero"
          onChange={(url) => onChange({ ...draftSettings, heroImageUrl: url })}
        />
      </section>

      {/* 2. Announcement Bar Editor */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
          <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
            2. شريط الإعلان العلوي (Announcement Banner)
          </h3>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
            <input
              type="checkbox"
              checked={draftSettings.announcementEnabled}
              onChange={(e) =>
                onChange({ ...draftSettings, announcementEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#F6D58A]"
            />
            تفعيل الشريط العلوي
          </label>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            نص الإعلان
          </label>
          <input
            type="text"
            value={draftSettings.announcementText}
            onChange={(e) => onChange({ ...draftSettings, announcementText: e.target.value })}
            className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              نص الرابط المختصر
            </label>
            <input
              type="text"
              value={draftSettings.announcementLinkText}
              onChange={(e) =>
                onChange({ ...draftSettings, announcementLinkText: e.target.value })
              }
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              وجهة الرابط (#section أو https://...)
            </label>
            <input
              type="text"
              dir="ltr"
              value={draftSettings.announcementLinkHref}
              onChange={(e) =>
                onChange({ ...draftSettings, announcementLinkHref: e.target.value })
              }
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 3. Closing CTA Section */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <div className="border-b border-white/[0.08] pb-3">
          <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
            3. قسم الدعوة الختامي (Closing CTA)
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              العنوان الفرعي (Kicker)
            </label>
            <input
              type="text"
              value={draftSettings.closingKicker}
              onChange={(e) => onChange({ ...draftSettings, closingKicker: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              نص الزر الأساسي الختامي
            </label>
            <input
              type="text"
              value={draftSettings.closingPrimaryCtaLabel}
              onChange={(e) =>
                onChange({ ...draftSettings, closingPrimaryCtaLabel: e.target.value })
              }
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            العنوان الختامي
          </label>
          <input
            type="text"
            value={draftSettings.closingHeadline}
            onChange={(e) => onChange({ ...draftSettings, closingHeadline: e.target.value })}
            className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            النص الختامي
          </label>
          <textarea
            rows={2}
            value={draftSettings.closingDescription}
            onChange={(e) => onChange({ ...draftSettings, closingDescription: e.target.value })}
            className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3.5 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>
      </section>

      {/* 4. Homepage Sections Order & Visibility */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
          <LayoutTemplate className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
          <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
            4. ترتيب الأقسام وإظهارها أو إخفاؤها
          </h3>
        </div>

        <div className="space-y-2.5">
          {draftSettings.homeSections.map((section, idx) => (
            <div
              key={section.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#0B0E16] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="tabular-nums text-xs font-bold text-[#F6D58A]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">{section.label}</p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {section.visible ? 'ظاهر في الصفحة الرئيسية' : 'مخفي عن الزوار'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  aria-label="تحريك القسم للأعلى"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#111520] text-[#94A3B8] hover:border-[#F6D58A]/50 hover:text-[#F8FAFC] disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === draftSettings.homeSections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  aria-label="تحريك القسم للأسفل"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#111520] text-[#94A3B8] hover:border-[#F6D58A]/50 hover:text-[#F8FAFC] disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(idx)}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors ${
                    section.visible
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-white/12 bg-[#111520] text-[#94A3B8]'
                  }`}
                >
                  {section.visible ? (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      ظاهر
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      مخفي
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
