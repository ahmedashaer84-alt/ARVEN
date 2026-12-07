import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowRight, KeyRound, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { auth, firebaseProjectInfo } from '../../lib/firebase';
import {
  bootstrapPrimaryAdminUid,
  checkAdminAuthorization,
  signInAdminWithGoogle,
  signOutAdmin,
  type AdminAuthCheckResult,
} from '../../services/firestoreService';

interface AdminAuthGateProps {
  onBackToSite: () => void;
  children: (ctx: {
    user: User;
    authCheck: AdminAuthCheckResult;
    onSignOut: () => Promise<void>;
  }) => React.ReactNode;
}

export function AdminAuthGate({ onBackToSite, children }: AdminAuthGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authCheck, setAuthCheck] = useState<AdminAuthCheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const verifyUser = async (currentUser: User) => {
    setErrorMessage(null);
    try {
      const result = await checkAdminAuthorization(currentUser);
      setAuthCheck(result);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'تعذّر التحقق من صلاحية الأدمن في Firestore. تحقق من اتصالك بالإنترنت.'
      );
      setAuthCheck(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await verifyUser(nextUser);
      } else {
        setAuthCheck(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMessage(null);
    try {
      const signedInUser = await signInAdminWithGoogle();
      setUser(signedInUser);
      await verifyUser(signedInUser);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/popup-closed-by-user')) {
        setErrorMessage('تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.');
      } else if (msg.includes('auth/unauthorized-domain')) {
        setErrorMessage(
          'النطاق الحالي غير مضاف في Authorized Domains داخل Firebase Authentication. أضف النطاق من Firebase Console ثم أعد المحاولة.'
        );
      } else {
        setErrorMessage(`تعذّر تسجيل الدخول بحساب Google: ${msg}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleBootstrap = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMessage(null);
    try {
      await bootstrapPrimaryAdminUid(user);
      await verifyUser(user);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'تعذّر تفعيل سجل الأدمن الأساسي.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setErrorMessage(null);
    try {
      await signOutAdmin();
      setUser(null);
      setAuthCheck(null);
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090B10] px-4 text-[#F8FAFC]">
        <div className="w-full max-w-md rounded-xl border border-white/[0.08] bg-[#111520] p-8 text-center">
          <p className="text-xs font-medium text-[#F6D58A]">ARVEN | لوحة الإدارة</p>
          <p className="font-heading mt-3 text-lg font-bold">جارٍ التحقق من الجلسة...</p>
          <p className="mt-2 text-xs text-[#94A3B8]">
            يتم فحص مصادقة Firebase Auth وصلاحية UID في Firestore.
          </p>
        </div>
      </div>
    );
  }

  if (user && authCheck?.isAdmin) {
    return <>{children({ user, authCheck, onSignOut: handleSignOut })}</>;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090B10] px-4 py-12 text-[#F8FAFC]">
      <div className="w-full max-w-lg rounded-xl border border-white/[0.09] bg-[#111520] p-7 sm:p-9">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="text-xs font-medium text-[#F6D58A]">أحمد الشاعر | ARVEN</p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#F8FAFC]">
              لوحة إدارة المنصة
            </h1>
          </div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-white/12 bg-[#090B10] px-3.5 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#F6D58A]/45 hover:text-[#F8FAFC]"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            الموقع العام
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {!user ? (
            <>
              <p className="text-sm leading-[1.8] text-[#94A3B8]">
                الوصول إلى لوحة الإدارة محمي عبر{' '}
                <span className="text-[#F8FAFC]">Firebase Authentication</span>{' '}
                وقواعد أمان Firestore المرتبطة بمعرّف الأدمن المعتمد (UID). سجّل الدخول بحساب Google المصرّح له للمتابعة.
              </p>

              <div className="rounded-lg border border-white/[0.07] bg-[#0B0E16] p-4 text-xs text-[#94A3B8]">
                <div className="flex items-center justify-between gap-3">
                  <span>المشروع المتصل</span>
                  <span dir="ltr" className="font-mono text-[#F8FAFC]">
                    {firebaseProjectInfo.projectId}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span>قاعدة Firestore</span>
                  <span dir="ltr" className="truncate font-mono text-[#F6D58A]">
                    {firebaseProjectInfo.databaseId}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="btn-gold-sweep inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-6 py-3 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                {busy ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول بحساب Google المعتمد'}
              </button>
            </>
          ) : authCheck?.canBootstrapPrimaryOwner ? (
            <>
              <div className="rounded-lg border border-[#F6D58A]/30 bg-[#F6D58A]/[0.06] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#F6D58A]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  تفعيل صلاحية الأدمن الأساسي لأول مرة
                </div>
                <p className="mt-2 text-xs leading-[1.8] text-[#F8FAFC]/85">
                  تم التحقق من بريدك الأساسي ({user.email}). انقر أدناه لربط معرّف حسابك (UID) في مجموعة{' '}
                  <code dir="ltr" className="font-mono text-[#F6D58A]">/admins/{user.uid}</code>{' '}
                  والدخول إلى لوحة الإدارة.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleBootstrap}
                  className="btn-gold-sweep inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] disabled:opacity-60"
                >
                  {busy ? 'جارٍ التفعيل...' : 'تأكيد وتفعيل صلاحية الأدمن'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSignOut}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-md border border-white/12 bg-[#0B0E16] px-4 py-2.5 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  خروج
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-red-300">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  هذا الحساب غير مصرّح له بدخول لوحة الإدارة
                </div>
                <p className="mt-2 text-xs leading-[1.8] text-red-100/85">
                  الحساب المسجّل حالياً (<span dir="ltr">{user.email || 'غير معروف'}</span>) غير مدرج كأدمن نشط في{' '}
                  <code dir="ltr" className="font-mono">/admins/{user.uid}</code>.
                  يمنع النظام ترقية الصلاحيات ذاتياً لحماية المنصة.
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/15 bg-[#0B0E16] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                تسجيل الخروج والتبديل إلى حساب آخر
              </button>
            </>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/35 bg-red-500/10 p-4 text-xs leading-[1.8] text-red-200"
            >
              {errorMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
