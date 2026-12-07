import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import {
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  type Course,
  type SiteContent,
  type SiteSettings,
} from '../../data/courses';
import {
  fetchAllCoursesAsAdmin,
  fetchClickEventsAsAdmin,
  fetchPublicSiteContent,
  fetchPublicSiteSettings,
  saveSiteContentAsAdmin,
  saveSiteSettingsAsAdmin,
  type ClickEventRecord,
} from '../../services/firestoreService';
import { AdminAnalyticsTab } from './AdminAnalyticsTab';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminContentTab } from './AdminContentTab';
import { AdminCoursesTab } from './AdminCoursesTab';
import { AdminHomepageTab } from './AdminHomepageTab';
import { AdminOverviewTab, type AdminTabId } from './AdminOverviewTab';
import { AdminPreviewModal } from './AdminPreviewModal';
import { AdminSettingsTab } from './AdminSettingsTab';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onDataMutated?: () => void;
}

const NAV_ITEMS: { id: AdminTabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'نظرة عامة والاتصال', icon: LayoutDashboard },
  { id: 'courses', label: 'الكورسات والأغلفة', icon: BookOpen },
  { id: 'homepage', label: 'الواجهة والأقسام', icon: LayoutTemplate },
  { id: 'content', label: 'المحتوى والأسئلة', icon: FileText },
  { id: 'settings', label: 'الإعدادات العامة و SEO', icon: Settings },
  { id: 'analytics', label: 'تحليلات النقرات', icon: BarChart3 },
];

function AdminWorkspace({
  userEmail,
  userUid,
  onSignOut,
  onBackToSite,
  onDataMutated,
}: {
  userEmail: string | null;
  userUid: string;
  onSignOut: () => Promise<void>;
  onBackToSite: () => void;
  onDataMutated?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [courses, setCourses] = useState<Course[]>([]);
  const [savedSettings, setSavedSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [savedContent, setSavedContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [draftContent, setDraftContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [clickEvents, setClickEvents] = useState<ClickEventRecord[]>([]);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingContent, setSavingContent] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 5500);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    try {
      const [allCourses, settings, content, events] = await Promise.all([
        fetchAllCoursesAsAdmin(),
        fetchPublicSiteSettings(),
        fetchPublicSiteContent(),
        fetchClickEventsAsAdmin(500).catch(() => [] as ClickEventRecord[]),
      ]);
      setCourses(allCourses);
      setSavedSettings(settings);
      setDraftSettings(settings);
      setSavedContent(content);
      setDraftContent(content);
      setClickEvents(events);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error
          ? `تعذّر تحميل بيانات لوحة الإدارة: ${err.message}`
          : 'تعذّر تحميل بيانات لوحة الإدارة من Firestore.'
      );
    } finally {
      setLoadingInitial(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const refreshCoursesOnly = useCallback(async () => {
    const allCourses = await fetchAllCoursesAsAdmin();
    setCourses(allCourses);
    onDataMutated?.();
  }, [onDataMutated]);

  const refreshAnalyticsOnly = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const events = await fetchClickEventsAsAdmin(500);
      setClickEvents(events);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'تعذّر تحديث سجل النقرات.'
      );
    } finally {
      setLoadingAnalytics(false);
    }
  }, [showToast]);

  const hasUnsavedSettings = useMemo(
    () => JSON.stringify(draftSettings) !== JSON.stringify(savedSettings),
    [draftSettings, savedSettings]
  );

  const hasUnsavedContent = useMemo(
    () => JSON.stringify(draftContent) !== JSON.stringify(savedContent),
    [draftContent, savedContent]
  );

  const hasAnyUnsaved = hasUnsavedSettings || hasUnsavedContent;

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await saveSiteSettingsAsAdmin(draftSettings);
      const fresh = await fetchPublicSiteSettings();
      setSavedSettings(fresh);
      setDraftSettings(fresh);
      onDataMutated?.();
      showToast('success', 'تم حفظ ونشر إعدادات الموقع والواجهة بنجاح.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'تعذّر حفظ إعدادات الموقع في Firestore.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveContent = async () => {
    setSavingContent(true);
    try {
      await saveSiteContentAsAdmin(draftContent);
      const fresh = await fetchPublicSiteContent();
      setSavedContent(fresh);
      setDraftContent(fresh);
      onDataMutated?.();
      showToast('success', 'تم حفظ ونشر المحتوى التعريفي والمسارات والأسئلة الشائعة بنجاح.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'تعذّر حفظ المحتوى في Firestore.'
      );
    } finally {
      setSavingContent(false);
    }
  };

  const handlePublishFromPreview = async () => {
    if (hasUnsavedSettings) {
      await handleSaveSettings();
    }
    if (hasUnsavedContent) {
      await handleSaveContent();
    }
    setPreviewOpen(false);
  };

  const activeNavLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label ?? 'لوحة الإدارة';

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F8FAFC] lg:flex">
      {/* Desktop Sidebar (260px fixed) */}
      <aside className="hidden w-[264px] shrink-0 flex-col border-l border-white/[0.08] bg-[#0C0F17] lg:flex">
        <div className="border-b border-white/[0.08] px-6 py-5">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#F6D58A]">
            {draftSettings.brandSubname || 'ARVEN'} ADMIN
          </p>
          <p className="font-heading mt-1 text-base font-bold text-[#F8FAFC]">
            لوحة إدارة المنصة
          </p>
        </div>

        <nav aria-label="أقسام لوحة الإدارة" className="flex-1 space-y-1 p-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 text-right text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border border-[#F6D58A]/35 bg-[#F6D58A]/12 text-[#F6D58A]'
                    : 'border border-transparent text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Admin Account Card */}
        <div className="border-t border-white/[0.08] p-4 space-y-3">
          <div className="rounded-lg border border-white/[0.07] bg-[#111520] p-3">
            <p className="text-[11px] text-[#94A3B8]">حساب الأدمن المعتمد</p>
            <p dir="ltr" className="mt-1 truncate text-xs font-semibold text-[#F8FAFC]">
              {userEmail || 'Admin'}
            </p>
            <p dir="ltr" className="mt-0.5 truncate font-mono text-[10px] text-[#94A3B8]">
              UID: {userUid}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void onSignOut()}
            className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/10 bg-[#0B0E16] px-3 text-xs font-semibold text-[#94A3B8] transition-colors hover:border-red-500/35 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#04060A]/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="flex w-72 flex-col border-l border-white/[0.08] bg-[#0C0F17] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <p className="text-[11px] font-medium text-[#F6D58A]">ARVEN ADMIN</p>
                <p className="font-heading text-sm font-bold text-[#F8FAFC]">لوحة الإدارة</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="إغلاق القائمة"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-[#94A3B8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 text-right text-xs font-semibold ${
                      isActive
                        ? 'border border-[#F6D58A]/35 bg-[#F6D58A]/12 text-[#F6D58A]'
                        : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => void onSignOut()}
              className="mt-4 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-white/10 bg-[#0B0E16] text-xs font-semibold text-[#94A3B8]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Command Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#090B10]/92 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="فتح قائمة لوحة الإدارة"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/12 bg-[#111520] text-[#F8FAFC] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] text-[#94A3B8]">لوحة إدارة ARVEN</p>
              <h1 className="font-heading text-base font-bold text-[#F8FAFC] sm:text-lg">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasAnyUnsaved && (
              <span className="text-xs font-semibold text-[#F6D58A]">
                توجد تعديلات غير منشورة
              </span>
            )}

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F6D58A]/40 bg-[#F6D58A]/10 px-3.5 py-2 text-xs font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A] hover:text-[#090B10]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              معاينة الموقع
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-white/12 bg-[#111520] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/45 hover:text-[#F6D58A]"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              العودة للموقع العام
            </button>
          </div>
        </header>

        {/* Feedback Toast Banner */}
        {toast && (
          <div className="px-4 pt-4 sm:px-6 lg:px-8">
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs font-medium ${
                toast.type === 'success'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-500/35 bg-red-500/10 text-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="إغلاق الإشعار"
                className="cursor-pointer opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {loadingInitial ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-12 text-center">
              <p className="font-heading text-base font-bold text-[#F8FAFC]">
                جارٍ تحميل بيانات المنصة من Firestore...
              </p>
              <p className="mt-2 text-xs text-[#94A3B8]">
                يتم جلب الكورسات، الإعدادات، المحتوى التحريري، وسجل النقرات.
              </p>
            </div>
          ) : activeTab === 'overview' ? (
            <AdminOverviewTab
              courses={courses}
              siteSettings={draftSettings}
              siteContent={draftContent}
              clickEvents={clickEvents}
              onNavigateTab={setActiveTab}
              onRefreshAll={loadAllAdminData}
              onNotify={showToast}
            />
          ) : activeTab === 'courses' ? (
            <AdminCoursesTab
              courses={courses}
              categories={draftSettings.categories}
              onRefreshCourses={refreshCoursesOnly}
              onNotify={showToast}
            />
          ) : activeTab === 'homepage' ? (
            <AdminHomepageTab
              draftSettings={draftSettings}
              onChange={setDraftSettings}
              saving={savingSettings}
              hasUnsavedChanges={hasUnsavedSettings}
              onPreview={() => setPreviewOpen(true)}
              onSave={handleSaveSettings}
            />
          ) : activeTab === 'content' ? (
            <AdminContentTab
              draftContent={draftContent}
              courses={courses}
              categories={draftSettings.categories}
              onChange={setDraftContent}
              saving={savingContent}
              hasUnsavedChanges={hasUnsavedContent}
              onPreview={() => setPreviewOpen(true)}
              onSave={handleSaveContent}
            />
          ) : activeTab === 'settings' ? (
            <AdminSettingsTab
              draftSettings={draftSettings}
              onChange={setDraftSettings}
              saving={savingSettings}
              hasUnsavedChanges={hasUnsavedSettings}
              onPreview={() => setPreviewOpen(true)}
              onSave={handleSaveSettings}
            />
          ) : (
            <AdminAnalyticsTab
              courses={courses}
              clickEvents={clickEvents}
              loading={loadingAnalytics}
              onRefresh={refreshAnalyticsOnly}
            />
          )}
        </main>
      </div>

      {/* Live Draft Preview Modal */}
      <AdminPreviewModal
        open={previewOpen}
        courses={courses}
        siteSettings={draftSettings}
        siteContent={draftContent}
        hasUnsavedChanges={hasAnyUnsaved}
        saving={savingSettings || savingContent}
        onClose={() => setPreviewOpen(false)}
        onPublishDrafts={handlePublishFromPreview}
      />
    </div>
  );
}

export function AdminDashboard({ onBackToSite, onDataMutated }: AdminDashboardProps) {
  return (
    <AdminAuthGate onBackToSite={onBackToSite}>
      {({ user, onSignOut }) => (
        <AdminWorkspace
          userEmail={user.email}
          userUid={user.uid}
          onSignOut={onSignOut}
          onBackToSite={onBackToSite}
          onDataMutated={onDataMutated}
        />
      )}
    </AdminAuthGate>
  );
}
