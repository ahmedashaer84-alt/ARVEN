import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  LayoutTemplate,
  RefreshCw,
  Settings,
  XCircle,
} from 'lucide-react';
import type { Course, SiteContent, SiteSettings } from '../../data/courses';
import { checkFirebaseHealth, type FirebaseHealthReport } from '../../lib/firebase';
import {
  inspectFirestoreSeedStatusAsAdmin,
  seedInitialCatalogAsAdmin,
  type ClickEventRecord,
  type SeedStatusSnapshot,
} from '../../services/firestoreService';

export type AdminTabId =
  | 'overview'
  | 'courses'
  | 'homepage'
  | 'content'
  | 'settings'
  | 'analytics';

interface AdminOverviewTabProps {
  courses: Course[];
  siteSettings: SiteSettings;
  siteContent: SiteContent;
  clickEvents: ClickEventRecord[];
  onNavigateTab: (tab: AdminTabId) => void;
  onRefreshAll: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminOverviewTab({
  courses,
  siteSettings,
  siteContent,
  clickEvents,
  onNavigateTab,
  onRefreshAll,
  onNotify,
}: AdminOverviewTabProps) {
  const [health, setHealth] = useState<FirebaseHealthReport | null>(null);
  const [seedStatus, setSeedStatus] = useState<SeedStatusSnapshot | null>(null);
  const [checking, setChecking] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const runDiagnostics = async () => {
    setChecking(true);
    try {
      const [healthReport, status] = await Promise.all([
        checkFirebaseHealth(),
        inspectFirestoreSeedStatusAsAdmin(),
      ]);
      setHealth(healthReport);
      setSeedStatus(status);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'تعذّر فحص حالة اتصال Firebase.'
      );
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    void runDiagnostics();
  }, []);

  const handleCompleteSeed = async () => {
    setSeeding(true);
    try {
      const report = await seedInitialCatalogAsAdmin();
      await Promise.all([runDiagnostics(), onRefreshAll()]);
      const createdParts: string[] = [];
      if (report.coursesCreated > 0) createdParts.push(`${report.coursesCreated} كورس`);
      if (report.settingsCreated) createdParts.push('إعدادات الموقع');
      if (report.contentCreated) createdParts.push('المحتوى التعريفي والأسئلة الشائعة');
      onNotify(
        'success',
        createdParts.length > 0
          ? `تم استكمال تهيئة Firestore بنجاح: ${createdParts.join('، ')}.`
          : 'جميع السجلات الأساسية موجودة بالفعل في Firestore.'
      );
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'تعذّر استكمال تهيئة السجلات في Firestore.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const publishedCount = courses.filter((c) => c.isPublished).length;
  const draftCount = courses.length - publishedCount;
  const regClicks = clickEvents.filter((e) => e.eventType === 'registration_click').length;
  const waClicks = clickEvents.filter((e) => e.eventType === 'whatsapp_click').length;
  const visibleSectionsCount = siteSettings.homeSections.filter((s) => s.visible).length;

  const needsSeedCompletion =
    seedStatus &&
    (seedStatus.missingCourseIds.length > 0 ||
      !seedStatus.siteSettingsExists ||
      !seedStatus.siteContentExists);

  return (
    <div className="space-y-6">
      {/* KPI Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <p className="text-xs text-[#94A3B8]">إجمالي البرامج التدريبية</p>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F8FAFC]">
            {courses.length}
          </p>
          <p className="tabular-nums mt-2 text-xs text-[#94A3B8]">
            <span className="text-[#F6D58A]">{publishedCount} منشور</span>
            <span className="mx-1.5 text-white/25">·</span>
            <span>{draftCount} مسودة</span>
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <p className="text-xs text-[#94A3B8]">نقرات أزرار التسجيل</p>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F6D58A]">
            {regClicks}
          </p>
          <p className="mt-2 text-xs text-[#94A3B8]">نقرات تحويل فعلية مسجلة في Firestore</p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <p className="text-xs text-[#94A3B8]">نقرات استفسارات واتساب</p>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F8FAFC]">
            {waClicks}
          </p>
          <p className="mt-2 text-xs text-[#94A3B8]">
            {siteSettings.whatsappNumber ? 'رقم الواتساب مفعّل' : 'لم يُضف رقم واتساب بعد'}
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5">
          <p className="text-xs text-[#94A3B8]">تنظيم الموقع والمحتوى</p>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-[#F8FAFC]">
            {visibleSectionsCount}/{siteSettings.homeSections.length}
          </p>
          <p className="tabular-nums mt-2 text-xs text-[#94A3B8]">
            {siteSettings.categories.length} تصنيفات · {siteContent.faqItems.length} أسئلة شائعة
          </p>
        </div>
      </div>

      {/* Firebase Live Connection Diagnostics */}
      <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#F6D58A]" aria-hidden="true" />
            <div>
              <h2 className="font-heading text-base font-bold text-[#F8FAFC]">
                حالة اتصال Firebase وقاعدة البيانات
              </h2>
              <p className="text-xs text-[#94A3B8]">
                فحص مباشر لمشروع ARVEN القائم دون إنشاء مشاريع بديلة
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={checking}
            onClick={runDiagnostics}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-white/12 bg-[#0B0E16] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
            إعادة الفحص
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4">
            <p className="text-[11px] text-[#94A3B8]">حالة Firestore</p>
            <div className="mt-2 flex items-center gap-2 text-sm font-bold">
              {checking ? (
                <span className="text-[#94A3B8]">جارٍ الفحص...</span>
              ) : health?.firestoreReachable ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">متصل ويعمل</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-red-400" aria-hidden="true" />
                  <span className="text-red-300">تعذّر الاتصال</span>
                </>
              )}
            </div>
            {health && (
              <p className="tabular-nums mt-1.5 text-[11px] text-[#94A3B8]">
                زمن الاستجابة: {health.latencyMs} مللي ثانية
              </p>
            )}
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4">
            <p className="text-[11px] text-[#94A3B8]">معرّف المشروع (Project ID)</p>
            <p dir="ltr" className="mt-2 truncate font-mono text-sm font-semibold text-[#F8FAFC]">
              {health?.projectId || 'arven-ffd85'}
            </p>
            <p className="mt-1.5 text-[11px] text-[#94A3B8]">الموقع: me-central1 (الدوحة)</p>
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4">
            <p className="text-[11px] text-[#94A3B8]">قاعدة Firestore النشطة</p>
            <p dir="ltr" className="mt-2 truncate font-mono text-xs font-semibold text-[#F6D58A]">
              {health?.databaseId || 'ai-studio-arven-...'}
            </p>
            <p className="mt-1.5 text-[11px] text-[#94A3B8]">
              {seedStatus?.siteSettingsExists ? 'siteSettings/public متصل' : 'siteSettings غير مهيأ'}
            </p>
          </div>

          <div className="rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4">
            <p className="text-[11px] text-[#94A3B8]">مساحة تخزين الصور (Storage)</p>
            <p dir="ltr" className="mt-2 truncate font-mono text-xs font-semibold text-[#F8FAFC]">
              {health?.storageBucket || 'arven-ffd85.firebasestorage.app'}
            </p>
            <p className="mt-1.5 text-[11px] text-[#94A3B8]">
              يتطلب تفعيل Storage ونشر storage.rules
            </p>
          </div>
        </div>

        {/* Optional Idempotent Seed Completion Banner */}
        {needsSeedCompletion && (
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-lg border border-[#F6D58A]/30 bg-[#F6D58A]/[0.06] p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold text-[#F6D58A]">
                تتوفر مستندات افتراضية لم تُحفظ بعد في Firestore
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {!seedStatus.siteContentExists
                  ? 'مستند المحتوى التحريري (/siteContent/public) غير محفوظ بعد في Firestore ويعمل حالياً من القيم الافتراضية.'
                  : 'بعض السجلات الأساسية غير موجودة بعد.'}{' '}
                يمكنك حفظها الآن دون المساس بأي بيانات حالية.
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleCompleteSeed}
              className="btn-gold-sweep min-h-[42px] shrink-0 cursor-pointer rounded-md bg-[#F6D58A] px-5 py-2 text-xs font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:opacity-60"
            >
              {seeding ? 'جارٍ الحفظ...' : 'حفظ المستندات الناقصة في Firestore'}
            </button>
          </div>
        )}
      </div>

      {/* Quick Control Shortcuts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateTab('courses')}
          className="group flex cursor-pointer flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111520] p-5 text-right transition-colors hover:border-[#F6D58A]/45"
        >
          <BookOpen className="h-5 w-5 text-[#F6D58A]" aria-hidden="true" />
          <div className="mt-4">
            <h3 className="font-heading text-sm font-bold text-[#F8FAFC] group-hover:text-[#F6D58A]">
              إدارة الكورسات والأغلفة
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              تعديل الأسعار، المدربين، الروابط، الترتيب، ورفع أغلفة جديدة.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('homepage')}
          className="group flex cursor-pointer flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111520] p-5 text-right transition-colors hover:border-[#F6D58A]/45"
        >
          <LayoutTemplate className="h-5 w-5 text-[#F6D58A]" aria-hidden="true" />
          <div className="mt-4">
            <h3 className="font-heading text-sm font-bold text-[#F8FAFC] group-hover:text-[#F6D58A]">
              محرر الواجهة والأقسام
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              تخصيص الـ Hero، شريط الإعلان، وترتيب أو إخفاء أقسام الصفحة.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('content')}
          className="group flex cursor-pointer flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111520] p-5 text-right transition-colors hover:border-[#F6D58A]/45"
        >
          <FileText className="h-5 w-5 text-[#F6D58A]" aria-hidden="true" />
          <div className="mt-4">
            <h3 className="font-heading text-sm font-bold text-[#F8FAFC] group-hover:text-[#F6D58A]">
              المحتوى والمسارات والأسئلة
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              تعديل قسم «لماذا هذه البرامج»، المسارات التعليمية، والـ FAQ.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('analytics')}
          className="group flex cursor-pointer flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111520] p-5 text-right transition-colors hover:border-[#F6D58A]/45"
        >
          <BarChart3 className="h-5 w-5 text-[#F6D58A]" aria-hidden="true" />
          <div className="mt-4">
            <h3 className="font-heading text-sm font-bold text-[#F8FAFC] group-hover:text-[#F6D58A]">
              تحليلات النقرات والأداء
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              متابعة نقرات التسجيل وواتساب لكل كورس بدقة وشفافية.
            </p>
          </div>
        </button>
      </div>

      {/* Settings Quick Tip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0D1018] px-5 py-4">
        <div className="flex items-center gap-3">
          <Activity className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
          <p className="text-xs text-[#94A3B8]">
            هل تريد تعديل الألوان، الشعار، رقم الواتساب، التصنيفات، أو بيانات SEO؟
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('settings')}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/35 bg-[#F6D58A]/10 px-4 py-1.5 text-xs font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A] hover:text-[#090B10]"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          فتح الإعدادات العامة
        </button>
      </div>
    </div>
  );
}
