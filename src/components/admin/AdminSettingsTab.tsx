import { useState } from 'react';
import { Check, Eye, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../../data/courses';
import { ImageUploadField } from './ImageUploadField';

interface AdminSettingsTabProps {
  draftSettings: SiteSettings;
  onChange: (next: SiteSettings) => void;
  saving: boolean;
  hasUnsavedChanges: boolean;
  onPreview: () => void;
  onSave: () => Promise<void>;
}

export function AdminSettingsTab({
  draftSettings,
  onChange,
  saving,
  hasUnsavedChanges,
  onPreview,
  onSave,
}: AdminSettingsTabProps) {
  const [newCategory, setNewCategory] = useState('');

  const handleAddCategory = () => {
    const cleaned = newCategory.trim();
    if (cleaned.length < 2 || draftSettings.categories.includes(cleaned)) return;
    if (draftSettings.categories.length >= 12) return;
    onChange({
      ...draftSettings,
      categories: [...draftSettings.categories, cleaned],
    });
    setNewCategory('');
  };

  const handleRemoveCategory = (index: number) => {
    if (draftSettings.categories.length <= 1) return;
    onChange({
      ...draftSettings,
      categories: draftSettings.categories.filter((_, idx) => idx !== index),
    });
  };

  const handleResetColors = () => {
    onChange({
      ...draftSettings,
      backgroundColor: DEFAULT_SITE_SETTINGS.backgroundColor,
      surfaceColor: DEFAULT_SITE_SETTINGS.surfaceColor,
      accentColor: DEFAULT_SITE_SETTINGS.accentColor,
      accentSecondaryColor: DEFAULT_SITE_SETTINGS.accentSecondaryColor,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111520] p-5">
        <div>
          <h2 className="font-heading text-base font-bold text-[#F8FAFC]">
            الإعدادات العامة والهوية وبيانات SEO
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            عدّل اسم المنصة، الشعار، الألوان، بيانات التواصل، التصنيفات، التذييل، ووسوم محركات البحث.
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
            {saving ? 'جارٍ الحفظ...' : 'حفظ ونشر الإعدادات'}
          </button>
        </div>
      </div>

      {/* 1. Brand Identity & Logo */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-5">
        <h3 className="font-heading border-b border-white/[0.08] pb-3 text-sm font-bold text-[#F6D58A]">
          1. الهوية والشعار
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              اسم المنصة / المؤسس
            </label>
            <input
              type="text"
              value={draftSettings.brandName}
              onChange={(e) => onChange({ ...draftSettings, brandName: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              الاسم التجاري الفرعي (Brand Mark)
            </label>
            <input
              type="text"
              dir="ltr"
              value={draftSettings.brandSubname}
              onChange={(e) => onChange({ ...draftSettings, brandSubname: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>

        <ImageUploadField
          label="شعار المنصة (اختياري)"
          helperText="يظهر بجانب اسم المنصة في الشريط العلوي والتذييل."
          value={draftSettings.logoUrl}
          folder="branding"
          aspectClass="aspect-square max-w-[140px]"
          onChange={(url) => onChange({ ...draftSettings, logoUrl: url })}
        />
      </section>

      {/* 2. Theme Colors */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
          <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
            2. ألوان الهوية البصرية (Obsidian Luxury Palette)
          </h3>
          <button
            type="button"
            onClick={handleResetColors}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F6D58A]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            استعادة الألوان الأصلية
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              { key: 'backgroundColor', label: 'لون الخلفية الأساسية' },
              { key: 'surfaceColor', label: 'لون البطاقات والأسطح' },
              { key: 'accentColor', label: 'اللون الذهبي الرئيسي' },
              { key: 'accentSecondaryColor', label: 'اللون الثانوي (Amber)' },
            ] as const
          ).map(({ key, label }) => (
            <div
              key={key}
              className="rounded-lg border border-white/[0.08] bg-[#0B0E16] p-3.5 space-y-2.5"
            >
              <label className="block text-xs font-semibold text-[#F8FAFC]">{label}</label>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={draftSettings[key]}
                  onChange={(e) => onChange({ ...draftSettings, [key]: e.target.value })}
                  className="h-10 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={draftSettings[key]}
                  onChange={(e) => onChange({ ...draftSettings, [key]: e.target.value })}
                  className="h-10 flex-1 rounded-md border border-white/10 bg-[#111520] px-2.5 text-left font-mono text-xs text-[#F8FAFC]"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Contact, WhatsApp, Instagram & Consultation URL */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <h3 className="font-heading border-b border-white/[0.08] pb-3 text-sm font-bold text-[#F6D58A]">
          3. قنوات التواصل وروابط التسجيل والاستشارة
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              رقم الواتساب الرسمي (بالرمز الدولي بدون + أو مسافات)
            </label>
            <input
              type="text"
              dir="ltr"
              value={draftSettings.whatsappNumber}
              onChange={(e) =>
                onChange({
                  ...draftSettings,
                  whatsappNumber: e.target.value.replace(/[^\d]/g, '').slice(0, 20),
                })
              }
              placeholder="مثال: 97450000000"
              className="tabular-nums h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              رابط الاستشارة الافتراضي (HTTPS اختياري)
            </label>
            <input
              type="url"
              dir="ltr"
              value={draftSettings.defaultConsultationUrl}
              onChange={(e) =>
                onChange({ ...draftSettings, defaultConsultationUrl: e.target.value })
              }
              placeholder="https://calendly.com/..."
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              حساب إنستغرام الشخصي
            </label>
            <input
              type="text"
              dir="ltr"
              value={draftSettings.instagramPersonal}
              onChange={(e) => onChange({ ...draftSettings, instagramPersonal: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              حساب إنستغرام الرسمي للمنصة
            </label>
            <input
              type="text"
              dir="ltr"
              value={draftSettings.instagramBrand}
              onChange={(e) => onChange({ ...draftSettings, instagramBrand: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 4. Dynamic Categories Manager */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <h3 className="font-heading border-b border-white/[0.08] pb-3 text-sm font-bold text-[#F6D58A]">
          4. إدارة التصنيفات (Categories)
        </h3>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCategory();
              }
            }}
            placeholder="أضف تصنيفاً جديداً..."
            className="h-10 min-w-[220px] flex-1 rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            disabled={newCategory.trim().length < 2 || draftSettings.categories.length >= 12}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-4 text-xs font-semibold text-[#F6D58A] hover:bg-[#F6D58A] hover:text-[#090B10] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            إضافة تصنيف
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {draftSettings.categories.map((cat, idx) => (
            <div
              key={`${cat}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0B0E16] px-3.5 py-2.5"
            >
              <input
                type="text"
                value={cat}
                onChange={(e) => {
                  const next = draftSettings.categories.map((c, i) =>
                    i === idx ? e.target.value : c
                  );
                  onChange({ ...draftSettings, categories: next });
                }}
                className="flex-1 bg-transparent text-xs font-semibold text-[#F8FAFC] focus:outline-none"
              />
              <button
                type="button"
                disabled={draftSettings.categories.length <= 1}
                onClick={() => handleRemoveCategory(idx)}
                aria-label={`حذف تصنيف ${cat}`}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#94A3B8] hover:text-red-300 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Footer Settings */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <h3 className="font-heading border-b border-white/[0.08] pb-3 text-sm font-bold text-[#F6D58A]">
          5. معلومات التذييل (Footer)
        </h3>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            النص التعريفي في التذييل
          </label>
          <textarea
            rows={2}
            value={draftSettings.footerTagline}
            onChange={(e) => onChange({ ...draftSettings, footerTagline: e.target.value })}
            className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              سطر حقوق النشر
            </label>
            <input
              type="text"
              value={draftSettings.footerCopyright}
              onChange={(e) => onChange({ ...draftSettings, footerCopyright: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
              العبارة الختامية الجانبية
            </label>
            <input
              type="text"
              value={draftSettings.footerSubnote}
              onChange={(e) => onChange({ ...draftSettings, footerSubnote: e.target.value })}
              className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 6. SEO Metadata */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
        <h3 className="font-heading border-b border-white/[0.08] pb-3 text-sm font-bold text-[#F6D58A]">
          6. إعدادات محركات البحث والمشاركة (SEO)
        </h3>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            عنوان الصفحة (Meta Title)
          </label>
          <input
            type="text"
            value={draftSettings.seoTitle}
            onChange={(e) => onChange({ ...draftSettings, seoTitle: e.target.value })}
            className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
            وصف محركات البحث (Meta Description)
          </label>
          <textarea
            rows={2}
            value={draftSettings.seoDescription}
            onChange={(e) => onChange({ ...draftSettings, seoDescription: e.target.value })}
            className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
          />
        </div>

        <ImageUploadField
          label="صورة المشاركة الاجتماعية (OpenGraph Image)"
          helperText="تُستخدم عند مشاركة رابط المنصة (المقاس المثالي 1200×630)."
          value={draftSettings.seoOgImage}
          folder="seo"
          onChange={(url) => onChange({ ...draftSettings, seoOgImage: url })}
        />
      </section>
    </div>
  );
}
