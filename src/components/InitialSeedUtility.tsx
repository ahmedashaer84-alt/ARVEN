import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check, Copy, Database, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { auth } from '../lib/firebase';
import {
  bootstrapPrimaryAdminUid,
  checkAdminAuthorization,
  inspectFirestoreSeedStatusAsAdmin,
  seedInitialCatalogAsAdmin,
  signInAdminWithGoogle,
  signOutAdmin,
  type AdminAuthCheckResult,
  type SeedExecutionReport,
  type SeedStatusSnapshot,
} from '../services/firestoreService';

/**
 * Isolated Phase 2.5 Initial Admin UID Bootstrap & One-Time Seeding Utility.
 * Accessible strictly via ?setup=1 so the approved public website remains untouched.
 * Not an admin dashboard—performs only first-admin UID authorization and one-time seeding.
 */
export function InitialSeedUtility() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminCheck, setAdminCheck] = useState<AdminAuthCheckResult | null>(null);
  const [seedStatus, setSeedStatus] = useState<SeedStatusSnapshot | null>(null);
  const [seedReport, setSeedReport] = useState<SeedExecutionReport | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const refreshAdminAndSeedState = async (currentUser: User | null) => {
    if (!currentUser) {
      setAdminCheck(null);
      setSeedStatus(null);
      return;
    }

    setErrorMessage(null);
    try {
      const check = await checkAdminAuthorization(currentUser);
      setAdminCheck(check);

      if (check.isAdmin) {
        const snapshot = await inspectFirestoreSeedStatusAsAdmin();
        setSeedStatus(snapshot);
      } else {
        setSeedStatus(null);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void refreshAdminAndSeedState(nextUser);
    });
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setBusyAction('signin');
    setErrorMessage(null);
    try {
      await signInAdminWithGoogle();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction(null);
    }
  };

  const handleSignOut = async () => {
    setBusyAction('signout');
    setErrorMessage(null);
    setSeedReport(null);
    try {
      await signOutAdmin();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction(null);
    }
  };

  const handleBootstrapAdmin = async () => {
    if (!user) return;
    setBusyAction('bootstrap');
    setErrorMessage(null);
    try {
      await bootstrapPrimaryAdminUid(user);
      await refreshAdminAndSeedState(user);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction(null);
    }
  };

  const handleSeedOnce = async () => {
    if (!user || !adminCheck?.isAdmin) return;
    setBusyAction('seed');
    setErrorMessage(null);
    try {
      const report = await seedInitialCatalogAsAdmin();
      setSeedReport(report);
      const snapshot = await inspectFirestoreSeedStatusAsAdmin();
      setSeedStatus(snapshot);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  const allSeeded =
    Boolean(seedStatus) &&
    seedStatus!.missingCourseIds.length === 0 &&
    seedStatus!.siteSettingsExists;

  return (
    <div dir="rtl" className="min-h-screen bg-[#090B10] px-4 py-12 text-[#F8FAFC] sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <p className="text-xs font-medium text-[#F6D58A]">أحمد الشاعر | ARVEN</p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#F8FAFC]">
              التهيئة الأولية الآمنة لقاعدة البيانات
            </h1>
            <p className="mt-1 text-xs text-[#94A3B8]">
              ربط معرّف المسؤول الأول وتعبئة البرامج الثمانية وإعدادات الموقع مرة واحدة
            </p>
          </div>
          <a
            href="/"
            className="inline-flex min-h-[40px] whitespace-nowrap items-center justify-center rounded-md border border-white/15 px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A]"
          >
            العودة إلى الموقع العام
          </a>
        </div>

        {/* Target Firebase Project Info */}
        <div className="rounded-xl border border-white/[0.08] bg-[#111520] p-5 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="text-[#94A3B8]">Project ID</span>
              <p dir="ltr" className="mt-1 text-right font-mono text-sm font-semibold text-[#F6D58A]">
                {firebaseConfig.projectId}
              </p>
            </div>
            <div>
              <span className="text-[#94A3B8]">Firestore Database ID</span>
              <p dir="ltr" className="mt-1 truncate text-right font-mono text-xs text-[#F8FAFC]">
                {firebaseConfig.firestoreDatabaseId}
              </p>
            </div>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-red-400/35 bg-red-950/30 p-4 text-xs leading-relaxed text-red-200"
          >
            <p className="font-semibold text-red-300">تعذّر إتمام العملية:</p>
            <p dir="ltr" className="mt-1 break-all font-mono text-[11px]">
              {errorMessage}
            </p>
          </div>
        )}

        {/* Step 1: Google Sign-In */}
        <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#F6D58A]">الخطوة 1</p>
              <h2 className="font-heading mt-1 text-lg font-bold text-[#F8FAFC]">
                تسجيل الدخول بحساب Google المصرّح له
              </h2>
            </div>
            {user && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleSignOut}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:border-white/30 hover:text-[#F8FAFC]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                تسجيل الخروج
              </button>
            )}
          </div>

          {!authReady ? (
            <p className="mt-4 text-xs text-[#94A3B8]">جارٍ التحقق من حالة الجلسة...</p>
          ) : !user ? (
            <div className="mt-4">
              <p className="text-xs leading-relaxed text-[#94A3B8]">
                سجّل الدخول عبر Google باستخدام البريد الأساسي{' '}
                <span dir="ltr" className="font-mono text-[#F8FAFC]">
                  ahmedashaer84@gmail.com
                </span>
                .
              </p>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleSignIn}
                className="btn-gold-sweep mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {busyAction === 'signin' ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول عبر Google'}
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3 rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#94A3B8]">البريد الإلكتروني</span>
                <span dir="ltr" className="font-mono text-[#F8FAFC]">
                  {user.email} ({user.emailVerified ? 'Verified' : 'Unverified'})
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#94A3B8]">Firebase Auth UID</span>
                <div className="flex items-center gap-2">
                  <span dir="ltr" className="font-mono text-[#F6D58A]">
                    {user.uid}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUid}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/12 px-2 py-1 text-[11px] text-[#F8FAFC] hover:border-[#F6D58A]/50"
                  >
                    {copiedUid ? (
                      <>
                        <Check className="h-3 w-3 text-[#F6D58A]" aria-hidden="true" />
                        تم
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        نسخ
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Step 2: UID-Bound First Admin Authorization */}
        {user && (
          <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6">
            <p className="text-xs font-medium text-[#F6D58A]">الخطوة 2</p>
            <h2 className="font-heading mt-1 text-lg font-bold text-[#F8FAFC]">
              التحقق من صلاحية المسؤول المرتبطة بـ UID
            </h2>

            {adminCheck?.isAdmin ? (
              <div className="mt-4 flex items-center gap-3 rounded-lg border border-[#F6D58A]/30 bg-[#F6D58A]/[0.06] p-4 text-xs text-[#F8FAFC]">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#F6D58A]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#F6D58A]">تم التحقق من صلاحية المسؤول بنجاح</p>
                  <p className="mt-1 text-[#94A3B8]">
                    السجل <span dir="ltr" className="font-mono text-[#F8FAFC]">/admins/{user.uid}</span>{' '}
                    مفعّل ونشط وفق قواعد الأمان.
                  </p>
                </div>
              </div>
            ) : adminCheck?.canBootstrapPrimaryOwner ? (
              <div className="mt-4">
                <p className="text-xs leading-relaxed text-[#94A3B8]">
                  تم التحقق من بريدك الأساسي. اضغط أدناه لإنشاء سجل المسؤول المرتبط بمعرّفك الدائم{' '}
                  <span dir="ltr" className="font-mono text-[#F8FAFC]">
                    /admins/{user.uid}
                  </span>{' '}
                  لمرة واحدة.
                </p>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleBootstrapAdmin}
                  className="btn-gold-sweep mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {busyAction === 'bootstrap'
                    ? 'جارٍ اعتماد معرّف المسؤول...'
                    : 'اعتماد معرّف المسؤول الأول (UID)'}
                </button>
              </div>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-red-300">
                هذا الحساب غير مخوّل كمسؤول في قواعد الأمان ولا يمكنه منح نفسه صلاحيات إدارية.
              </p>
            )}
          </section>
        )}

        {/* Step 3: Idempotent Initial Seeding */}
        {user && adminCheck?.isAdmin && (
          <section className="rounded-xl border border-white/[0.08] bg-[#111520] p-6">
            <p className="text-xs font-medium text-[#F6D58A]">الخطوة 3</p>
            <h2 className="font-heading mt-1 text-lg font-bold text-[#F8FAFC]">
              تعبئة البرامج الثمانية وإعدادات الموقع (مرة واحدة)
            </h2>

            {seedStatus && (
              <div className="mt-4 grid gap-3 rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[#94A3B8]">البرامج المنشورة</span>
                  <p className="tabular-nums mt-1 text-base font-bold text-[#F6D58A]">
                    {seedStatus.publishedCoursesFound} / 8
                  </p>
                </div>
                <div>
                  <span className="text-[#94A3B8]">البرامج غير المُنشأة</span>
                  <p className="tabular-nums mt-1 text-base font-bold text-[#F8FAFC]">
                    {seedStatus.missingCourseIds.length}
                  </p>
                </div>
                <div>
                  <span className="text-[#94A3B8]">siteSettings/public</span>
                  <p className="mt-1 text-base font-bold text-[#F8FAFC]">
                    {seedStatus.siteSettingsExists ? 'موجود' : 'غير موجود'}
                  </p>
                </div>
              </div>
            )}

            {seedReport && (
              <div className="mt-4 rounded-lg border border-[#F6D58A]/30 bg-[#F6D58A]/[0.06] p-4 text-xs text-[#F8FAFC]">
                <p className="font-semibold text-[#F6D58A]">نتيجة التنفيذ:</p>
                <p className="tabular-nums mt-1 text-[#94A3B8]">
                  تم إنشاء {seedReport.coursesCreated} برنامجاً (تم تخطي {seedReport.coursesSkipped} موجود مسبقاً) ·{' '}
                  siteSettings/public:{' '}
                  {seedReport.settingsCreated
                    ? 'تم إنشاؤه'
                    : seedReport.settingsSkipped
                      ? 'موجود مسبقاً'
                      : 'لم يتغير'}
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busyAction !== null || allSeeded}
                onClick={handleSeedOnce}
                className="btn-gold-sweep inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                {allSeeded
                  ? 'تمت تعبئة جميع البيانات الأولية بنجاح'
                  : busyAction === 'seed'
                    ? 'جارٍ تعبئة البيانات...'
                    : 'تعبئة البرامج الثمانية و siteSettings/public'}
              </button>

              {allSeeded && (
                <a
                  href="/"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#F6D58A]/45 px-5 py-2.5 text-sm font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A]/10"
                >
                  معاينة الموقع بالبيانات الحية
                </a>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
