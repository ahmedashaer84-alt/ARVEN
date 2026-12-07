import { useEffect } from 'react';
import { Check, Eye, X } from 'lucide-react';
import type { Course, SiteContent, SiteSettings } from '../../data/courses';
import { PublicSiteView } from '../PublicSiteView';

interface AdminPreviewModalProps {
  open: boolean;
  courses: Course[];
  siteSettings: SiteSettings;
  siteContent: SiteContent;
  hasUnsavedChanges: boolean;
  saving: boolean;
  onClose: () => void;
  onPublishDrafts: () => Promise<void>;
}

export function AdminPreviewModal({
  open,
  courses,
  siteSettings,
  siteContent,
  hasUnsavedChanges,
  saving,
  onClose,
  onPublishDrafts,
}: AdminPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="معاينة التعديلات قبل النشر"
      className="fixed inset-0 z-50 flex flex-col bg-[#090B10]"
    >
      {/* Top Preview Control Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#F6D58A]/30 bg-[#111520] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Eye className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
          <div>
            <p className="font-heading text-sm font-bold text-[#F8FAFC]">
              وضع المعاينة الحية للموقع
            </p>
            <p className="text-[11px] text-[#94A3B8]">
              {hasUnsavedChanges
                ? 'تعرض هذه المعاينة تعديلاتك غير المحفوظة بعد. النقرات هنا لا تُسجّل في التحليلات.'
                : 'تعرض هذه المعاينة النسخة المنشورة الحالية. النقرات هنا لا تُسجّل في التحليلات.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {hasUnsavedChanges && (
            <button
              type="button"
              disabled={saving}
              onClick={onPublishDrafts}
              className="btn-gold-sweep inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md bg-[#F6D58A] px-4 py-2 text-xs font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:opacity-60"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {saving ? 'جارٍ النشر...' : 'حفظ ونشر التعديلات'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            إغلاق المعاينة
          </button>
        </div>
      </div>

      {/* Live Preview Viewport */}
      <div className="flex-1 overflow-y-auto">
        <PublicSiteView
          courses={courses}
          siteSettings={siteSettings}
          siteContent={siteContent}
          isCoursesLiveInFirestore={false}
          previewMode
        />
      </div>
    </div>
  );
}
