import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, Plus, Trash2 } from 'lucide-react';
import type { Course, SiteContent } from '../../data/courses';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminContentTabProps {
  draftContent: SiteContent;
  courses: Course[];
  categories: string[];
  onChange: (next: SiteContent) => void;
  saving: boolean;
  hasUnsavedChanges: boolean;
  onPreview: () => void;
  onSave: () => Promise<void>;
}

type ContentSubTab = 'why' | 'paths' | 'faq';

export function AdminContentTab({
  draftContent,
  courses,
  categories,
  onChange,
  saving,
  hasUnsavedChanges,
  onPreview,
  onSave,
}: AdminContentTabProps) {
  const [subTab, setSubTab] = useState<ContentSubTab>('why');
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'pillar' | 'path' | 'faq';
    index: number;
    label: string;
  } | null>(null);

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'pillar') {
      const next = draftContent.whyPillars
        .filter((_, idx) => idx !== confirmDelete.index)
        .map((p, idx) => ({ ...p, number: String(idx + 1).padStart(2, '0') }));
      onChange({ ...draftContent, whyPillars: next });
    } else if (confirmDelete.kind === 'path') {
      const next = draftContent.learningPaths.filter((_, idx) => idx !== confirmDelete.index);
      onChange({ ...draftContent, learningPaths: next });
    } else if (confirmDelete.kind === 'faq') {
      const next = draftContent.faqItems.filter((_, idx) => idx !== confirmDelete.index);
      onChange({ ...draftContent, faqItems: next });
    }
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111520] p-5">
        <div>
          <h2 className="font-heading text-base font-bold text-[#F8FAFC]">
            إدارة المحتوى التعريفي والمسارات والأسئلة الشائعة
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            تحكّم كامل في مميزات الأكاديمية، المسارات التعليمية التفاعلية، والأسئلة الشائعة.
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
            {saving ? 'جارٍ الحفظ...' : 'حفظ ونشر المحتوى'}
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label="أقسام المحتوى التحريري"
        className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111520] p-1"
      >
        {(
          [
            { id: 'why', label: `لماذا هذه البرامج (${draftContent.whyPillars.length})` },
            { id: 'paths', label: `المسارات التعليمية (${draftContent.learningPaths.length})` },
            { id: 'faq', label: `الأسئلة الشائعة (${draftContent.faqItems.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[40px] cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === tab.id
                ? 'bg-[#F6D58A] text-[#090B10]'
                : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: Why These Programs */}
      {subTab === 'why' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
            <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
              مقدمة قسم «لماذا هذه البرامج»
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  العنوان الفرعي (Kicker)
                </label>
                <input
                  type="text"
                  value={draftContent.whyKicker}
                  onChange={(e) => onChange({ ...draftContent, whyKicker: e.target.value })}
                  className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  العنوان الرئيسي
                </label>
                <input
                  type="text"
                  value={draftContent.whyHeadline}
                  onChange={(e) => onChange({ ...draftContent, whyHeadline: e.target.value })}
                  className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                النص التعريفي
              </label>
              <textarea
                rows={3}
                value={draftContent.whyDescription}
                onChange={(e) => onChange({ ...draftContent, whyDescription: e.target.value })}
                className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                الملاحظة السفلية
              </label>
              <textarea
                rows={2}
                value={draftContent.whyNote}
                onChange={(e) => onChange({ ...draftContent, whyNote: e.target.value })}
                className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
                مميزات الأكاديمية والركائز ({draftContent.whyPillars.length}/10)
              </h3>
              <button
                type="button"
                disabled={draftContent.whyPillars.length >= 10}
                onClick={() => {
                  const nextNum = String(draftContent.whyPillars.length + 1).padStart(2, '0');
                  onChange({
                    ...draftContent,
                    whyPillars: [
                      ...draftContent.whyPillars,
                      { number: nextNum, title: 'ميزة جديدة', description: '' },
                    ],
                  });
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-3.5 text-xs font-semibold text-[#F6D58A] hover:bg-[#F6D58A] hover:text-[#090B10] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                إضافة ركيزة
              </button>
            </div>

            <div className="space-y-3">
              {draftContent.whyPillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-white/[0.08] bg-[#0B0E16] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-bold text-[#F6D58A]">
                      الركيزة {pillar.number}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'pillar',
                          index: idx,
                          label: pillar.title || `الركيزة ${pillar.number}`,
                        })
                      }
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#94A3B8] hover:text-red-300"
                      aria-label="حذف الركيزة"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => {
                      const next = draftContent.whyPillars.map((p, i) =>
                        i === idx ? { ...p, title: e.target.value } : p
                      );
                      onChange({ ...draftContent, whyPillars: next });
                    }}
                    placeholder="عنوان الركيزة"
                    className="h-10 w-full rounded-md border border-white/10 bg-[#111520] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={pillar.description}
                    onChange={(e) => {
                      const next = draftContent.whyPillars.map((p, i) =>
                        i === idx ? { ...p, description: e.target.value } : p
                      );
                      onChange({ ...draftContent, whyPillars: next });
                    }}
                    placeholder="شرح الركيزة"
                    className="w-full rounded-md border border-white/10 bg-[#111520] p-3 text-xs leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Learning Paths */}
      {subTab === 'paths' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
            <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
              عناوين قسم المسارات التعليمية
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  العنوان الفرعي (Kicker)
                </label>
                <input
                  type="text"
                  value={draftContent.learningPathKicker}
                  onChange={(e) =>
                    onChange({ ...draftContent, learningPathKicker: e.target.value })
                  }
                  className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  العنوان الرئيسي
                </label>
                <input
                  type="text"
                  value={draftContent.learningPathHeadline}
                  onChange={(e) =>
                    onChange({ ...draftContent, learningPathHeadline: e.target.value })
                  }
                  className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                وصف القسم
              </label>
              <textarea
                rows={2}
                value={draftContent.learningPathDescription}
                onChange={(e) =>
                  onChange({ ...draftContent, learningPathDescription: e.target.value })
                }
                className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
                المسارات المتاحة ({draftContent.learningPaths.length}/12)
              </h3>
              <button
                type="button"
                disabled={draftContent.learningPaths.length >= 12}
                onClick={() =>
                  onChange({
                    ...draftContent,
                    learningPaths: [
                      ...draftContent.learningPaths,
                      {
                        category: categories[0] || 'مسار جديد',
                        editorialTitle: 'مسار تدريبي جديد',
                        summary: '',
                        focusPoints: ['نقطة تركيز أولى'],
                        courseIds: [],
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-3.5 text-xs font-semibold text-[#F6D58A] hover:bg-[#F6D58A] hover:text-[#090B10] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                إضافة مسار
              </button>
            </div>

            <div className="space-y-4">
              {draftContent.learningPaths.map((track, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-white/[0.08] bg-[#0B0E16] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <span className="font-heading text-sm font-bold text-[#F6D58A]">
                      المسار {String(idx + 1).padStart(2, '0')}: {track.category}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'path',
                          index: idx,
                          label: track.editorialTitle || track.category,
                        })
                      }
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#94A3B8] hover:text-red-300"
                      aria-label="حذف المسار"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-[#94A3B8]">
                        اسم التصنيف / المسار
                      </label>
                      <input
                        type="text"
                        value={track.category}
                        onChange={(e) => {
                          const next = draftContent.learningPaths.map((t, i) =>
                            i === idx ? { ...t, category: e.target.value } : t
                          );
                          onChange({ ...draftContent, learningPaths: next });
                        }}
                        className="h-10 w-full rounded-md border border-white/10 bg-[#111520] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#94A3B8]">
                        العنوان التحريري للمسار
                      </label>
                      <input
                        type="text"
                        value={track.editorialTitle}
                        onChange={(e) => {
                          const next = draftContent.learningPaths.map((t, i) =>
                            i === idx ? { ...t, editorialTitle: e.target.value } : t
                          );
                          onChange({ ...draftContent, learningPaths: next });
                        }}
                        className="h-10 w-full rounded-md border border-white/10 bg-[#111520] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-[#94A3B8]">ملخص المسار</label>
                    <textarea
                      rows={2}
                      value={track.summary}
                      onChange={(e) => {
                        const next = draftContent.learningPaths.map((t, i) =>
                          i === idx ? { ...t, summary: e.target.value } : t
                        );
                        onChange({ ...draftContent, learningPaths: next });
                      }}
                      className="w-full rounded-md border border-white/10 bg-[#111520] p-3 text-xs leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-[#94A3B8]">
                      نقاط التركيز (كل نقطة في سطر منفصل)
                    </label>
                    <textarea
                      rows={3}
                      value={track.focusPoints.join('\n')}
                      onChange={(e) => {
                        const points = e.target.value.split('\n');
                        const next = draftContent.learningPaths.map((t, i) =>
                          i === idx ? { ...t, focusPoints: points } : t
                        );
                        onChange({ ...draftContent, learningPaths: next });
                      }}
                      className="w-full rounded-md border border-white/10 bg-[#111520] p-3 text-xs leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] font-semibold text-[#94A3B8]">
                      البرامج المرتبطة بهذا المسار:
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {courses.map((course) => {
                        const checked = track.courseIds.includes(course.id);
                        return (
                          <label
                            key={course.id}
                            className="flex cursor-pointer items-center gap-2 rounded-md border border-white/[0.06] bg-[#111520] px-3 py-2 text-xs text-[#F8FAFC]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const nextIds = e.target.checked
                                  ? [...track.courseIds, course.id]
                                  : track.courseIds.filter((id) => id !== course.id);
                                const next = draftContent.learningPaths.map((t, i) =>
                                  i === idx ? { ...t, courseIds: nextIds } : t
                                );
                                onChange({ ...draftContent, learningPaths: next });
                              }}
                              className="h-3.5 w-3.5 accent-[#F6D58A]"
                            />
                            <span dir="ltr" className="truncate text-right">
                              {course.title}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: FAQ */}
      {subTab === 'faq' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
            <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
              عناوين قسم الأسئلة الشائعة
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  العنوان الفرعي
                </label>
                <input
                  type="text"
                  value={draftContent.faqKicker}
                  onChange={(e) => onChange({ ...draftContent, faqKicker: e.target.value })}
                  className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  العنوان الرئيسي
                </label>
                <input
                  type="text"
                  value={draftContent.faqHeadline}
                  onChange={(e) => onChange({ ...draftContent, faqHeadline: e.target.value })}
                  className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                وصف القسم
              </label>
              <input
                type="text"
                value={draftContent.faqDescription}
                onChange={(e) => onChange({ ...draftContent, faqDescription: e.target.value })}
                className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-[#F6D58A]">
                قائمة الأسئلة والأجوبة ({draftContent.faqItems.length}/30)
              </h3>
              <button
                type="button"
                disabled={draftContent.faqItems.length >= 30}
                onClick={() =>
                  onChange({
                    ...draftContent,
                    faqItems: [
                      ...draftContent.faqItems,
                      {
                        id: `faq-${Date.now().toString(36)}`,
                        question: 'سؤال جديد؟',
                        answer: '',
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-3.5 text-xs font-semibold text-[#F6D58A] hover:bg-[#F6D58A] hover:text-[#090B10] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                إضافة سؤال
              </button>
            </div>

            <div className="space-y-3">
              {draftContent.faqItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-white/[0.08] bg-[#0B0E16] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-bold text-[#F6D58A]">
                      سؤال #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...draftContent.faqItems];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          onChange({ ...draftContent, faqItems: next });
                        }}
                        aria-label="تحريك للأعلى"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-white/10 bg-[#111520] text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === draftContent.faqItems.length - 1}
                        onClick={() => {
                          const next = [...draftContent.faqItems];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          onChange({ ...draftContent, faqItems: next });
                        }}
                        aria-label="تحريك للأسفل"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-white/10 bg-[#111520] text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            kind: 'faq',
                            index: idx,
                            label: item.question || `السؤال #${idx + 1}`,
                          })
                        }
                        aria-label="حذف السؤال"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => {
                      const next = draftContent.faqItems.map((f, i) =>
                        i === idx ? { ...f, question: e.target.value } : f
                      );
                      onChange({ ...draftContent, faqItems: next });
                    }}
                    placeholder="نص السؤال..."
                    className="h-10 w-full rounded-md border border-white/10 bg-[#111520] px-3 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                  />

                  <textarea
                    rows={3}
                    value={item.answer}
                    onChange={(e) => {
                      const next = draftContent.faqItems.map((f, i) =>
                        i === idx ? { ...f, answer: e.target.value } : f
                      );
                      onChange({ ...draftContent, faqItems: next });
                    }}
                    placeholder="نص الإجابة الواضحة..."
                    className="w-full rounded-md border border-white/10 bg-[#111520] p-3 text-xs leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="تأكيد الحذف"
        description={
          confirmDelete
            ? `هل تريد حذف «${confirmDelete.label}» من المسودة؟ تذكّر الضغط على «حفظ ونشر المحتوى» لتطبيق التغييرات على الموقع العام.`
            : ''
        }
        confirmLabel="حذف العنصر"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
