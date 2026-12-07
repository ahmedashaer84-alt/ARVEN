/**
 * Configurable Registration & Inquiry Destinations for ARVEN | أحمد الشاعر.
 *
 * Keep all external registration URLs and WhatsApp contact numbers null until
 * official destinations are provided. The UI reads this configuration and
 * presents clear, transparent temporary states rather than inventing URLs.
 */

export interface RegistrationConfig {
  /** Official WhatsApp number in international digits-only format (e.g., "2010XXXXXXXX"), or null if not yet configured. */
  whatsappNumber: string | null;
  /** General consultation booking or messaging URL, or null if not yet configured. */
  consultationUrl: string | null;
  /** Per-course external registration / referral URL keyed by course ID. */
  courseRegistrationUrls: Record<string, string | null>;
  /** Official social channels supplied by the brand. */
  social: {
    personalInstagramHandle: string;
    personalInstagramUrl: string;
    brandInstagramHandle: string;
    brandInstagramUrl: string;
  };
}

export const REGISTRATION_CONFIG: RegistrationConfig = {
  whatsappNumber: null,
  consultationUrl: null,
  courseRegistrationUrls: {
    'ai-diploma': null,
    'ai-in-business': null,
    'ai-content-guide': null,
    'ai-automation-growth': null,
    'digital-marketing-secrets': null,
    'world-class-sales': null,
    'content-zero-to-hero': null,
    'english-beginners': null,
  },
  social: {
    personalInstagramHandle: '@ahmed1ll7',
    personalInstagramUrl: 'https://www.instagram.com/ahmed1ll7',
    brandInstagramHandle: '@arven.l',
    brandInstagramUrl: 'https://www.instagram.com/arven.l',
  },
};

export function getCourseRegistrationUrl(
  courseId: string,
  courseReferralUrl?: string
): string | null {
  if (courseReferralUrl && courseReferralUrl.startsWith('https://')) {
    return courseReferralUrl;
  }
  return REGISTRATION_CONFIG.courseRegistrationUrls[courseId] ?? null;
}

export function buildWhatsAppInquiryMessage(courseTitle?: string): string {
  if (courseTitle) {
    return `مرحباً، أرغب بالاستفسار عن برنامج "${courseTitle}" عبر منصة أحمد الشاعر | ARVEN ومعرفة تفاصيل التسجيل المتاحة.`;
  }
  return 'مرحباً، أرغب باستشارة سريعة لاختيار المسار التدريبي الأنسب لي عبر منصة أحمد الشاعر | ARVEN.';
}

export function getWhatsAppUrl(
  courseTitle?: string,
  dynamicWhatsappNumber?: string
): string | null {
  const sourceNumber = dynamicWhatsappNumber?.trim() || REGISTRATION_CONFIG.whatsappNumber;
  if (!sourceNumber) {
    return null;
  }
  const cleanDigits = sourceNumber.replace(/[^\d]/g, '');
  if (!cleanDigits) {
    return null;
  }
  const text = encodeURIComponent(buildWhatsAppInquiryMessage(courseTitle));
  return `https://wa.me/${cleanDigits}?text=${text}`;
}

export function buildInstagramUrl(handle: string, fallbackUrl: string): string {
  const clean = handle.trim().replace(/^@+/, '');
  if (!clean || !/^[a-zA-Z0-9._]+$/.test(clean)) {
    return fallbackUrl;
  }
  return `https://www.instagram.com/${clean}`;
}
