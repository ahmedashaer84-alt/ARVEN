import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Instagram, MessageCircle, X } from 'lucide-react';
import {
  REGISTRATION_CONFIG,
  buildInstagramUrl,
  buildWhatsAppInquiryMessage,
  getCourseRegistrationUrl,
  getWhatsAppUrl,
} from '../config/registration';
import type { Course, SiteSettings } from '../data/courses';
import { CourseCoverArt } from './ArvenArtwork';

interface CourseDetailModalProps {
  course: Course | null;
  onClose: () => void;
  onOpenRegistration: (course: Course) => void;
  onOpenWhatsApp: (course: Course) => void;
}

export function CourseDetailModal({
  course,
  onClose,
  onOpenRegistration,
  onOpenWhatsApp,
}: CourseDetailModalProps) {
  useEffect(() => {
    if (!course) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [course, onClose]);

  if (!course) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060A]/82 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#F6D58A]/25 bg-[#111520] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق تفاصيل البرنامج"
          className="absolute left-4 top-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#090B10]/85 text-[#F8FAFC] transition-colors hover:border-[#F6D58A] hover:text-[#F6D58A] focus-visible:outline-2 focus-visible:outline-[#F6D58A]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Cover Header */}
        <CourseCoverArt course={course} className="aspect-[16/9]" />

        {/* Modal Body */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#F6D58A]">
            <span>{course.category}</span>
            {course.badge && (
              <>
                <span className="text-[#F6D58A]/45" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#F8FAFC]">{course.badge}</span>
              </>
            )}
          </div>

          <h2
            id="course-modal-title"
            dir="ltr"
            className="font-heading mt-2.5 text-right text-2xl font-bold leading-snug text-[#F8FAFC] sm:text-3xl"
          >
            {course.title}
          </h2>

          <p className="mt-4 text-sm leading-[1.85] text-[#94A3B8] sm:text-base">
            {course.description}
          </p>

          {/* Verified Program Highlights */}
          {course.highlights.length > 0 && (
            <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
              {course.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F8FAFC]/90"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#F6D58A]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Verified Program Facts */}
          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-white/[0.08] py-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#94A3B8]">المدرب</dt>
              <dd className="mt-1 text-sm font-semibold text-[#F8FAFC]">{course.instructor}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#94A3B8]">المدة التدريبية</dt>
              <dd className="tabular-nums mt-1 text-sm font-semibold text-[#F8FAFC]">
                {course.duration}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#94A3B8]">السعر</dt>
              <dd className="tabular-nums mt-1 text-sm font-bold text-[#F6D58A]">
                {course.price}
              </dd>
            </div>
          </dl>

          {/* Honest Notice */}
          <p className="mt-5 text-xs leading-[1.8] text-[#94A3B8]">
            للاطلاع على المحاور التفصيلية الكاملة، آلية الوصول، ومواعيد الالتحاق المتاحة لهذا البرنامج، يمكنك استخدام خيار التسجيل أو الاستفسار المباشر أدناه.
          </p>

          {/* Modal Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenRegistration(course)}
              className="btn-gold-sweep inline-flex min-h-[46px] flex-1 whitespace-nowrap cursor-pointer items-center justify-center rounded-md bg-[#F6D58A] px-6 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6] focus-visible:outline-2 focus-visible:outline-[#F6D58A]"
            >
              {course.registrationLabel || 'التسجيل في البرنامج'}
            </button>

            <button
              type="button"
              onClick={() => onOpenWhatsApp(course)}
              className="inline-flex min-h-[46px] flex-1 whitespace-nowrap cursor-pointer items-center justify-center gap-2 rounded-md border border-[#F6D58A]/35 bg-[#0B0E16] px-5 py-2.5 text-sm font-semibold text-[#F6D58A] transition-colors hover:border-[#F6D58A] hover:bg-[#F6D58A]/10 focus-visible:outline-2 focus-visible:outline-[#F6D58A]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              استفسار عبر واتساب
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export type ActionModalState =
  | { type: 'registration'; course: Course }
  | { type: 'whatsapp'; course: Course }
  | { type: 'consultation' }
  | null;

interface ActionChannelModalProps {
  actionState: ActionModalState;
  siteSettings: SiteSettings;
  onClose: () => void;
  onJumpToLearningPath: () => void;
}

export function ActionChannelModal({
  actionState,
  siteSettings,
  onClose,
  onJumpToLearningPath,
}: ActionChannelModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!actionState) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [actionState, onClose]);

  if (!actionState) return null;

  const isRegistration = actionState.type === 'registration';
  const isWhatsApp = actionState.type === 'whatsapp';
  const isConsultation = actionState.type === 'consultation';
  const targetCourse = isConsultation ? undefined : actionState.course;

  const configuredRegistrationUrl = targetCourse
    ? getCourseRegistrationUrl(targetCourse.id, targetCourse.referralUrl)
    : siteSettings.defaultConsultationUrl || REGISTRATION_CONFIG.consultationUrl;

  const configuredWhatsAppUrl = getWhatsAppUrl(
    targetCourse?.title,
    siteSettings.whatsappNumber
  );
  const inquiryMessage = buildWhatsAppInquiryMessage(targetCourse?.title);

  const personalHandle =
    siteSettings.instagramPersonal || REGISTRATION_CONFIG.social.personalInstagramHandle;
  const brandHandle =
    siteSettings.instagramBrand || REGISTRATION_CONFIG.social.brandInstagramHandle;
  const personalUrl = buildInstagramUrl(
    personalHandle,
    REGISTRATION_CONFIG.social.personalInstagramUrl
  );
  const brandUrl = buildInstagramUrl(
    brandHandle,
    REGISTRATION_CONFIG.social.brandInstagramUrl
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const modalTitle = isRegistration
    ? 'التسجيل في البرنامج'
    : isWhatsApp
      ? 'الاستفسار عبر واتساب'
      : 'استشارة لاختيار مسارك التدريبي';

  const brandLabel = siteSettings.brandSubname
    ? `${siteSettings.brandName} | ${siteSettings.brandSubname}`
    : siteSettings.brandName;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="action-channel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060A]/82 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-xl border border-[#F6D58A]/25 bg-[#111520] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#F6D58A]">{brandLabel}</p>
            <h2
              id="action-channel-title"
              className="font-heading mt-1 text-xl font-bold text-[#F8FAFC]"
            >
              {modalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/12 bg-[#090B10] text-[#94A3B8] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selected Program Summary when relevant */}
        {targetCourse && (
          <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#0B0E16] p-4">
            <p className="text-xs text-[#94A3B8]">البرنامج المختار</p>
            <p dir="ltr" className="font-heading mt-1 text-right text-base font-bold text-[#F8FAFC]">
              {targetCourse.title}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
              <span>{targetCourse.instructor}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{targetCourse.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-[#F6D58A]">
                {targetCourse.price}
              </span>
            </div>
          </div>
        )}

        {/* Active Configured Destination vs Clear Temporary State */}
        {isRegistration && configuredRegistrationUrl ? (
          <div className="mt-5">
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              رابط التسجيل المباشر لهذا البرنامج مفعّل ويمكنك المتابعة من خلاله الآن.
            </p>
            <a
              href={configuredRegistrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-sweep mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6]"
            >
              الانتقال إلى صفحة التسجيل
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        ) : isConsultation && configuredRegistrationUrl ? (
          <div className="mt-5 space-y-3">
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              يمكنك حجز أو طلب استشارتك التدريبية مباشرة عبر الرابط الرسمي المفعّل أدناه.
            </p>
            <a
              href={configuredRegistrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-sweep inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6]"
            >
              الانتقال إلى رابط الاستشارة
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            {configuredWhatsAppUrl && (
              <a
                href={configuredWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#F6D58A]/35 bg-[#0B0E16] px-5 py-2.5 text-sm font-semibold text-[#F6D58A] transition-colors hover:border-[#F6D58A] hover:bg-[#F6D58A]/10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                أو تواصل عبر واتساب
              </a>
            )}
          </div>
        ) : (isWhatsApp || isConsultation) && configuredWhatsAppUrl ? (
          <div className="mt-5">
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              يمكنك فتح محادثة واتساب مباشرة مع رسالة استفسار جاهزة حول اختيارك.
            </p>
            <a
              href={configuredWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-sweep mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#F6D58A] px-5 py-2.5 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBE2A6]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              متابعة عبر واتساب
            </a>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-[#F6D58A]/25 bg-[#F6D58A]/[0.05] p-4">
              <p className="text-xs font-semibold text-[#F6D58A]">
                حالة مؤقتة — بانتظار ربط القناة الرسمية
              </p>
              <p className="mt-1.5 text-xs leading-[1.8] text-[#F8FAFC]/85">
                {isRegistration
                  ? 'لم يتم تزويد رابط التسجيل المباشر لهذا البرنامج بعد. سيتم تفعيل الرابط الرسمي فور إضافته في إعدادات المنصة.'
                  : 'لم يتم تزويد رقم الواتساب الرسمي بعد. سيتم تفعيل المحادثة الفورية فور إضافة الرقم الرسمي في إعدادات المنصة.'}
              </p>
            </div>

            {/* Pre-formatted Inquiry Message with 1-click Copy */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#94A3B8]">
                <span>رسالة استفسار جاهزة للنسخ والإرسال</span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#F6D58A] transition-colors hover:text-[#FFF0C2]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      تم النسخ
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      نسخ الرسالة
                    </>
                  )}
                </button>
              </div>
              <div className="rounded-md border border-white/[0.08] bg-[#090B10] p-3.5 text-xs leading-relaxed text-[#F8FAFC]/90">
                {inquiryMessage}
              </div>
            </div>

            {/* Verified Instagram Contact Channels */}
            <div className="border-t border-white/[0.08] pt-4">
              <p className="text-xs text-[#94A3B8]">
                يمكنك التواصل حالياً عبر حسابات إنستغرام الرسمية:
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <a
                  href={personalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] flex-1 whitespace-nowrap items-center justify-center gap-2 rounded-md border border-white/12 bg-[#0B0E16] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A]"
                >
                  <Instagram className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
                  <span dir="ltr">{personalHandle}</span>
                </a>

                <a
                  href={brandUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] flex-1 whitespace-nowrap items-center justify-center gap-2 rounded-md border border-white/12 bg-[#0B0E16] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#F6D58A]/50 hover:text-[#F6D58A]"
                >
                  <Instagram className="h-4 w-4 text-[#F6D58A]" aria-hidden="true" />
                  <span dir="ltr">{brandHandle}</span>
                </a>
              </div>
            </div>

            {isConsultation && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToLearningPath();
                }}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-md border border-[#F6D58A]/35 bg-transparent px-4 py-2 text-xs font-semibold text-[#F6D58A] transition-colors hover:bg-[#F6D58A]/10"
              >
                أو جرّب دليل المسار التعليمي التفاعلي في الصفحة
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
