import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { Course, CourseVisualKind } from '../../data/courses';
import {
  createCourseAsAdmin,
  deleteCourseAsAdmin,
  reorderCoursesAsAdmin,
  setFeaturedCourseAsAdmin,
  toggleCoursePublishedAsAdmin,
  updateCourseAsAdmin,
  type CourseEditorInput,
} from '../../services/firestoreService';
import { deleteArvenMediaByUrl } from '../../services/storageService';
import { CourseCoverArt } from '../ArvenArtwork';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageUploadField } from './ImageUploadField';

interface AdminCoursesTabProps {
  courses: Course[];
  categories: string[];
  onRefreshCourses: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

function emptyCourseForm(defaultCategory: string, nextOrder: number): CourseEditorInput {
  return {
    id: '',
    code: String(nextOrder).padStart(2, '0'),
    title: '',
    category: defaultCategory,
    instructor: '',
    duration: '',
    price: '',
    badge: '',
    summary: '',
    highlights: [''],
    coverImageUrl: '',
    visualKind: 'photo',
    coverAlt: '',
    referralUrl: '',
    registrationLabel: 'التسجيل',
    isPublished: true,
    isFeatured: false,
    sortOrder: nextOrder,
  };
}

function courseToEditorInput(course: Course): CourseEditorInput {
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    category: course.category,
    instructor: course.instructor,
    duration: course.duration,
    price: course.price,
    badge: course.badge ?? '',
    summary: course.summary || course.description,
    highlights: course.highlights.length > 0 ? [...course.highlights] : [''],
    coverImageUrl: course.coverImageUrl || course.coverImage || '',
    visualKind: course.visualKind,
    coverAlt: course.coverAlt,
    referralUrl: course.referralUrl,
    registrationLabel: course.registrationLabel || 'التسجيل',
    isPublished: course.isPublished,
    isFeatured: course.isFeatured,
    sortOrder: course.sortOrder,
  };
}

export function AdminCoursesTab({
  courses,
  categories,
  onRefreshCourses,
  onNotify,
}: AdminCoursesTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('الكل');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseEditorInput>(() =>
    emptyCourseForm(categories[0] || 'الذكاء الاصطناعي', courses.length + 1)
  );
  const [saving, setSaving] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (categoryFilter !== 'الكل' && course.category !== categoryFilter) return false;
      if (statusFilter === 'published' && !course.isPublished) return false;
      if (statusFilter === 'draft' && course.isPublished) return false;
      if (!q) return true;
      return [course.title, course.instructor, course.category, course.price, course.id]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [courses, searchQuery, categoryFilter, statusFilter]);

  const isFiltered =
    searchQuery.trim() !== '' || categoryFilter !== 'الكل' || statusFilter !== 'all';

  const openCreateModal = () => {
    setEditingCourseId(null);
    setForm(emptyCourseForm(categories[0] || 'الذكاء الاصطناعي', courses.length + 1));
    setEditorOpen(true);
  };

  const openEditModal = (course: Course) => {
    setEditingCourseId(course.id);
    setForm(courseToEditorInput(course));
    setEditorOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedForm: CourseEditorInput = {
        ...form,
        highlights: form.highlights.map((h) => h.trim()).filter(Boolean),
      };

      if (editingCourseId) {
        await updateCourseAsAdmin(editingCourseId, cleanedForm);
        if (cleanedForm.isFeatured) {
          await setFeaturedCourseAsAdmin(editingCourseId, courses);
        }
        onNotify('success', `تم حفظ تعديلات برنامج «${cleanedForm.title}» بنجاح.`);
      } else {
        const newId = await createCourseAsAdmin(cleanedForm);
        if (cleanedForm.isFeatured) {
          await setFeaturedCourseAsAdmin(newId, [
            ...courses,
            { ...courses[0], id: newId, isFeatured: true },
          ]);
        }
        onNotify('success', `تم إضافة برنامج «${cleanedForm.title}» ونشره في قاعدة البيانات.`);
      }

      await onRefreshCourses();
      setEditorOpen(false);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'تعذّر حفظ بيانات البرنامج. تحقق من الحقول المطلوبة.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (course: Course) => {
    setBusyActionId(course.id);
    try {
      const nextState = !course.isPublished;
      await toggleCoursePublishedAsAdmin(course.id, nextState);
      await onRefreshCourses();
      onNotify(
        'success',
        nextState
          ? `تم نشر «${course.title}» في الموقع العام.`
          : `تم تحويل «${course.title}» إلى مسودة مخفية.`
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'تعذّر تحديث حالة النشر.');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleSetFeatured = async (course: Course) => {
    if (course.isFeatured) return;
    setBusyActionId(course.id);
    try {
      await setFeaturedCourseAsAdmin(course.id, courses);
      await onRefreshCourses();
      onNotify('success', `تم تعيين «${course.title}» كالدبلومة المختارة في الواجهة.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'تعذّر تعيين الدبلومة المختارة.');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= courses.length) return;
    const reordered = [...courses];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setBusyActionId(moved.id);
    try {
      await reorderCoursesAsAdmin(reordered);
      await onRefreshCourses();
      onNotify('success', 'تم تحديث ترتيب عرض البرامج بنجاح.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'تعذّر حفظ الترتيب الجديد.');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCourseAsAdmin(deleteTarget.id);
      if (deleteTarget.coverImageUrl) {
        await deleteArvenMediaByUrl(deleteTarget.coverImageUrl);
      }
      await onRefreshCourses();
      onNotify('success', `تم حذف برنامج «${deleteTarget.title}» نهائياً.`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'تعذّر حذف البرنامج.');
    } finally {
      setDeleting(false);
    }
  };

  const categoryOptions = useMemo(() => {
    const set = new Set<string>(categories);
    courses.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [categories, courses]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#111520] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الكورس أو المدرب..."
              className="h-10 w-full rounded-md border border-white/12 bg-[#0B0E16] pr-9 pl-3 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/65 focus:border-[#F6D58A]/60 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <select
            aria-label="تصفية حسب التصنيف"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-md border border-white/12 bg-[#0B0E16] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
          >
            <option value="الكل">جميع التصنيفات</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            aria-label="تصفية حسب الحالة"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
            className="h-10 rounded-md border border-white/12 bg-[#0B0E16] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
          >
            <option value="all">الكل ({courses.length})</option>
            <option value="published">
              منشور ({courses.filter((c) => c.isPublished).length})
            </option>
            <option value="draft">
              مسودة ({courses.filter((c) => !c.isPublished).length})
            </option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-gold-sweep inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2 text-xs font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          إضافة كورس جديد
        </button>
      </div>

      {/* Courses List */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-12 text-center">
          <p className="font-heading text-base font-bold text-[#F8FAFC]">
            لا توجد برامج مطابقة لعوامل التصفية الحالية
          </p>
          <p className="mt-1.5 text-xs text-[#94A3B8]">
            جرّب مسح البحث أو إضافة برنامج تدريبي جديد.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCourses.map((course, idx) => {
            const isBusy = busyActionId === course.id;
            return (
              <div
                key={course.id}
                className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#111520] p-4 transition-colors hover:border-white/[0.14] lg:flex-row lg:items-center"
              >
                {/* Cover Thumbnail */}
                <div className="w-full shrink-0 overflow-hidden rounded-lg border border-white/[0.08] lg:w-40">
                  <CourseCoverArt course={course} className="aspect-[16/10]" />
                </div>

                {/* Course Core Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="tabular-nums font-semibold text-[#94A3B8]">
                      #{course.code}
                    </span>
                    <span className="text-white/25">·</span>
                    <span className="font-medium text-[#F6D58A]">{course.category}</span>
                    <span className="text-white/25">·</span>
                    <span
                      className={`font-semibold ${
                        course.isPublished ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {course.isPublished ? 'منشور' : 'مسودة مخفية'}
                    </span>
                    {course.isFeatured && (
                      <>
                        <span className="text-white/25">·</span>
                        <span className="font-semibold text-[#F6D58A]">الدبلومة المختارة</span>
                      </>
                    )}
                  </div>

                  <h3
                    dir="ltr"
                    className="font-heading mt-1.5 text-right text-base font-bold text-[#F8FAFC]"
                  >
                    {course.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#94A3B8]">
                    <span>المدرب: {course.instructor}</span>
                    <span className="tabular-nums">المدة: {course.duration}</span>
                    <span className="tabular-nums font-semibold text-[#F6D58A]">
                      {course.price}
                    </span>
                    {course.referralUrl ? (
                      <a
                        href={course.referralUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-300 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        رابط التسجيل مفعّل
                      </a>
                    ) : (
                      <span className="text-[#94A3B8]/70">بدون رابط تسجيل خارجي</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3 lg:border-t-0 lg:pt-0">
                  {!isFiltered && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy || idx === 0}
                        onClick={() => handleMoveOrder(idx, -1)}
                        aria-label="تحريك للأعلى"
                        title="تحريك للأعلى"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#0B0E16] text-[#94A3B8] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || idx === courses.length - 1}
                        onClick={() => handleMoveOrder(idx, 1)}
                        aria-label="تحريك للأسفل"
                        title="تحريك للأسفل"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#0B0E16] text-[#94A3B8] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isBusy || course.isFeatured}
                    onClick={() => handleSetFeatured(course)}
                    title="تعيين كالدبلومة المختارة"
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors disabled:cursor-default ${
                      course.isFeatured
                        ? 'border-[#F6D58A]/50 bg-[#F6D58A]/15 text-[#F6D58A]'
                        : 'border-white/10 bg-[#0B0E16] text-[#94A3B8] hover:border-[#F6D58A]/45 hover:text-[#F6D58A]'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">مميز</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePublished(course)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0E16] px-3 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/45 hover:text-[#F6D58A] disabled:opacity-50"
                  >
                    {course.isPublished ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                        إخفاء
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        نشر
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEditModal(course)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-3.5 text-xs font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A] hover:text-[#090B10]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    تعديل
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setDeleteTarget(course)}
                    aria-label={`حذف ${course.title}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-red-500/25 bg-red-500/10 text-red-300 transition-colors hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Course Add / Edit Modal */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-editor-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060A]/82 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!saving) setEditorOpen(false);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#F6D58A]/25 bg-[#111520] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <p className="text-xs font-medium text-[#F6D58A]">
                  {editingCourseId ? 'تعديل برنامج تدريبي' : 'إضافة برنامج تدريبي جديد'}
                </p>
                <h2 id="course-editor-title" className="font-heading mt-0.5 text-xl font-bold text-[#F8FAFC]">
                  {editingCourseId ? form.title : 'تفاصيل البرنامج الجديد'}
                </h2>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditorOpen(false)}
                aria-label="إغلاق"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/12 bg-[#0B0E16] text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="mt-6 space-y-5">
              {/* Row 1: Title + Category */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    عنوان الكورس *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="مثال: AI Diploma – From Ideas to Execution"
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    التصنيف *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Instructor, Duration, Price */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    المدرب أو الجهة المقدمة *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.instructor}
                    onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    المدة التدريبية *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="مثال: 16 ساعة"
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    السعر *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="مثال: 150$ + الضريبة"
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 3: Badge, Registration Label, Code/Order */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    وسم تمييز اختياري
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="مثال: الأكثر طلباً"
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    نص زر التسجيل *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.registrationLabel}
                    onChange={(e) => setForm({ ...form, registrationLabel: e.target.value })}
                    placeholder="التسجيل"
                    className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                    ترتيب العرض (Sort Order)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={form.sortOrder}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setForm({
                        ...form,
                        sortOrder: val,
                        code: String(val).padStart(2, '0'),
                      });
                    }}
                    className="tabular-nums h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-sm text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                  />
                </div>
              </div>

              {/* Referral URL */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  رابط التسجيل الخارجي / الإحالة (HTTPS)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={form.referralUrl}
                  onChange={(e) => setForm({ ...form, referralUrl: e.target.value })}
                  placeholder="https://partner-academy.com/checkout?ref=arven"
                  className="h-11 w-full rounded-md border border-white/12 bg-[#0B0E16] px-3.5 text-left text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#F6D58A]/65 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#94A3B8]">
                  اتركه فارغاً لإظهار نافذة الاستفسار المؤقتة بدلاً من التوجيه الخارجي.
                </p>
              </div>

              {/* Summary */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                  ملخص البرنامج *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-md border border-white/12 bg-[#0B0E16] p-3.5 text-sm leading-relaxed text-[#F8FAFC] focus:border-[#F6D58A]/65 focus:outline-none"
                />
              </div>

              {/* Highlights List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#F8FAFC]">
                    أبرز النقاط والمحاور (حتى 10 نقاط)
                  </label>
                  <button
                    type="button"
                    disabled={form.highlights.length >= 10}
                    onClick={() => setForm({ ...form, highlights: [...form.highlights, ''] })}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#F6D58A] hover:text-[#FFF0C2] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    إضافة نقطة
                  </button>
                </div>
                <div className="space-y-2">
                  {form.highlights.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...form.highlights];
                          next[idx] = e.target.value;
                          setForm({ ...form, highlights: next });
                        }}
                        placeholder={`النقطة ${idx + 1}...`}
                        className="h-10 flex-1 rounded-md border border-white/12 bg-[#0B0E16] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = form.highlights.filter((_, i) => i !== idx);
                          setForm({ ...form, highlights: next.length > 0 ? next : [''] });
                        }}
                        aria-label="حذف النقطة"
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#0B0E16] text-[#94A3B8] hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cover Artwork & Firebase Storage Upload */}
              <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#0B0E16]/70 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                      نمط الغلاف البصري
                    </label>
                    <select
                      value={form.visualKind}
                      onChange={(e) =>
                        setForm({ ...form, visualKind: e.target.value as CourseVisualKind })
                      }
                      className="h-10 w-full rounded-md border border-white/12 bg-[#111520] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                    >
                      <option value="photo">صورة مخصصة (مرفوعة أو رابط)</option>
                      <option value="artwork-cinema">تصميم ARVEN سينمائي (صناعة المحتوى)</option>
                      <option value="artwork-language">تصميم ARVEN للغات</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]">
                      النص البديل للصورة (Alt)
                    </label>
                    <input
                      type="text"
                      value={form.coverAlt}
                      onChange={(e) => setForm({ ...form, coverAlt: e.target.value })}
                      placeholder="وصف مختصر لغلاف البرنامج"
                      className="h-10 w-full rounded-md border border-white/12 bg-[#111520] px-3 text-xs text-[#F8FAFC] focus:border-[#F6D58A]/60 focus:outline-none"
                    />
                  </div>
                </div>

                <ImageUploadField
                  label="صورة غلاف الكورس"
                  helperText="ارفع صورة جديدة (JPG/PNG/WebP حتى 5 ميجابايت) عبر Firebase Storage أو ألصق رابط HTTPS مباشر."
                  value={form.coverImageUrl}
                  folder="courses"
                  onChange={(url) =>
                    setForm({
                      ...form,
                      coverImageUrl: url,
                      visualKind: url ? 'photo' : form.visualKind,
                    })
                  }
                />
              </div>

              {/* Visibility Toggles */}
              <div className="flex flex-wrap items-center gap-6 border-t border-white/[0.08] pt-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="h-4 w-4 accent-[#F6D58A]"
                  />
                  نشر البرنامج للزوار في الموقع العام
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#F8FAFC]">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="h-4 w-4 accent-[#F6D58A]"
                  />
                  تعيين كالدبلومة المختارة في الواجهة الرئيسية
                </label>
              </div>

              {/* Footer Submit */}
              <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditorOpen(false)}
                  className="min-h-[42px] cursor-pointer rounded-md border border-white/12 bg-[#0B0E16] px-5 py-2 text-xs font-semibold text-[#F8FAFC]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gold-sweep min-h-[42px] cursor-pointer rounded-md bg-[#F6D58A] px-6 py-2 text-xs font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:opacity-60"
                >
                  {saving ? 'جارٍ الحفظ...' : editingCourseId ? 'حفظ التعديلات' : 'إضافة الكورس'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="تأكيد حذف البرنامج التدريبي"
        description={
          deleteTarget
            ? `هل أنت متأكد من حذف «${deleteTarget.title}» نهائياً من Firestore؟ لا يمكن التراجع عن هذا الإجراء بعد التنفيذ.`
            : ''
        }
        confirmLabel="حذف البرنامج نهائياً"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
