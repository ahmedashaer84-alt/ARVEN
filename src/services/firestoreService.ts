import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  COURSES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  type Course,
  type CourseVisualKind,
  type FaqItem,
  type LearningPathTrack,
  type SiteContent,
  type SiteSettings,
  type WhyPillar,
} from '../data/courses';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  ALLOWED_VISUAL_KINDS,
  BLUEPRINT_LIMITS,
  clampText,
  isSafeDocumentId,
  sanitizeAnnouncementHref,
  sanitizeCategories,
  sanitizeHexColor,
  sanitizeHighlights,
  sanitizeHomeSections,
  sanitizeOptionalCoverUrl,
  sanitizeOptionalHttpsUrl,
  sanitizeSiteContentPayload,
  sanitizeSiteSettingsPayload,
  sanitizeWhatsAppDigits,
  slugifyCourseId,
} from '../lib/firestoreValidation';

export type ClickEventType = 'registration_click' | 'whatsapp_click';

export interface ClickEventRecord {
  id: string;
  eventType: ClickEventType;
  courseId: string;
  courseTitle: string;
  createdAtMs: number;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  active: boolean;
  grantedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdminAuthCheckResult {
  isAdmin: boolean;
  canBootstrapPrimaryOwner: boolean;
  uid: string;
  email: string | null;
  record: AdminUserRecord | null;
}

export interface CoursesLoadResult {
  courses: Course[];
  isLiveFromFirestore: boolean;
}

export interface CourseEditorInput {
  id?: string;
  code: string;
  title: string;
  category: string;
  instructor: string;
  duration: string;
  price: string;
  badge: string;
  summary: string;
  highlights: string[];
  coverImageUrl: string;
  visualKind: CourseVisualKind;
  coverAlt: string;
  referralUrl: string;
  registrationLabel: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
}

const PRIMARY_OWNER_EMAIL = 'ahmedashaer84@gmail.com';

function mapFirestoreCourse(id: string, raw: Record<string, unknown>): Course | null {
  const category = typeof raw.category === 'string' ? raw.category.trim() : '';
  if (category.length < 2) {
    return null;
  }

  const visualKind = ALLOWED_VISUAL_KINDS.includes(raw.visualKind as CourseVisualKind)
    ? (raw.visualKind as CourseVisualKind)
    : 'photo';

  const summary = typeof raw.summary === 'string' ? raw.summary : '';
  const coverImageUrl = typeof raw.coverImageUrl === 'string' ? raw.coverImageUrl : '';
  const referralUrl = typeof raw.referralUrl === 'string' ? raw.referralUrl : '';
  const badge = typeof raw.badge === 'string' && raw.badge.trim() ? raw.badge : undefined;
  const highlights = Array.isArray(raw.highlights)
    ? raw.highlights.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    id,
    code: typeof raw.code === 'string' ? raw.code : '01',
    title: typeof raw.title === 'string' ? raw.title : '',
    category,
    instructor: typeof raw.instructor === 'string' ? raw.instructor : '',
    duration: typeof raw.duration === 'string' ? raw.duration : '',
    price: typeof raw.price === 'string' ? raw.price : '',
    badge,
    description: summary,
    summary,
    highlights,
    featured: Boolean(raw.isFeatured),
    isFeatured: Boolean(raw.isFeatured),
    isPublished: Boolean(raw.isPublished),
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 99,
    visualKind,
    coverImage: coverImageUrl || undefined,
    coverImageUrl,
    coverAlt: typeof raw.coverAlt === 'string' ? raw.coverAlt : '',
    referralUrl,
    registrationLabel:
      typeof raw.registrationLabel === 'string' && raw.registrationLabel.trim()
        ? raw.registrationLabel
        : 'التسجيل',
    searchKeywords: [],
  };
}

function buildValidatedCourseFields(input: CourseEditorInput) {
  const title = clampText(input.title, BLUEPRINT_LIMITS.course.titleMax);
  const category = clampText(input.category, BLUEPRINT_LIMITS.course.categoryMax);
  const instructor = clampText(input.instructor, BLUEPRINT_LIMITS.course.instructorMax);
  const duration = clampText(input.duration, BLUEPRINT_LIMITS.course.durationMax);
  const price = clampText(input.price, BLUEPRINT_LIMITS.course.priceMax);
  const summary = clampText(input.summary, BLUEPRINT_LIMITS.course.summaryMax);
  const registrationLabel =
    clampText(input.registrationLabel, BLUEPRINT_LIMITS.course.registrationLabelMax) || 'التسجيل';
  const coverAlt =
    clampText(input.coverAlt || title, BLUEPRINT_LIMITS.course.coverAltMax) || 'غلاف البرنامج التدريبي';

  if (title.length < BLUEPRINT_LIMITS.course.titleMin) {
    throw new Error('عنوان البرنامج قصير جداً (يجب أن يكون حرفين على الأقل).');
  }
  if (category.length < BLUEPRINT_LIMITS.course.categoryMin) {
    throw new Error('يرجى اختيار أو إدخال تصنيف صحيح للبرنامج.');
  }
  if (instructor.length < BLUEPRINT_LIMITS.course.instructorMin) {
    throw new Error('يرجى إدخال اسم المدرب أو الجهة المقدّمة.');
  }
  if (duration.length < BLUEPRINT_LIMITS.course.durationMin) {
    throw new Error('يرجى إدخال مدة البرنامج.');
  }
  if (price.length < BLUEPRINT_LIMITS.course.priceMin) {
    throw new Error('يرجى إدخال سعر البرنامج.');
  }
  if (summary.length < BLUEPRINT_LIMITS.course.summaryMin) {
    throw new Error('ملخص البرنامج يجب أن يحتوي على 10 أحرف على الأقل.');
  }

  const visualKind: CourseVisualKind = ALLOWED_VISUAL_KINDS.includes(input.visualKind)
    ? input.visualKind
    : 'photo';

  const sortOrder = Math.max(
    BLUEPRINT_LIMITS.course.sortOrderMin,
    Math.min(BLUEPRINT_LIMITS.course.sortOrderMax, Math.round(Number(input.sortOrder) || 1))
  );

  return {
    code: clampText(input.code || String(sortOrder).padStart(2, '0'), BLUEPRINT_LIMITS.course.codeMax),
    title,
    category,
    instructor,
    duration,
    price,
    badge: clampText(input.badge || '', BLUEPRINT_LIMITS.course.badgeMax),
    summary,
    highlights: sanitizeHighlights(input.highlights),
    coverImageUrl: sanitizeOptionalCoverUrl(input.coverImageUrl),
    visualKind,
    coverAlt: coverAlt.length >= 4 ? coverAlt : `غلاف ${title}`,
    referralUrl: sanitizeOptionalHttpsUrl(input.referralUrl),
    registrationLabel,
    isPublished: Boolean(input.isPublished),
    isFeatured: Boolean(input.isFeatured),
    sortOrder,
  };
}

/**
 * Loads publicly visible courses from Firestore (enforcing isPublished == true
 * in the query to satisfy security rules). Falls back seamlessly to the eight
 * approved initial courses if Firestore has not been seeded yet.
 */
export async function fetchPublishedCourses(): Promise<CoursesLoadResult> {
  const path = 'courses';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      limit(100)
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { courses: COURSES, isLiveFromFirestore: false };
    }

    const loaded = snapshot.docs
      .map((docSnap) => mapFirestoreCourse(docSnap.id, docSnap.data()))
      .filter((course): course is Course => Boolean(course))
      .sort((a, b) => a.sortOrder - b.sortOrder);

    if (loaded.length === 0) {
      return { courses: COURSES, isLiveFromFirestore: false };
    }

    return { courses: loaded, isLiveFromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Loads ALL courses (published + drafts) for verified administrators.
 */
export async function fetchAllCoursesAsAdmin(): Promise<Course[]> {
  const path = 'courses';
  try {
    const snapshot = await getDocs(query(collection(db, path), limit(100)));
    return snapshot.docs
      .map((docSnap) => mapFirestoreCourse(docSnap.id, docSnap.data()))
      .filter((course): course is Course => Boolean(course))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Loads the public siteSettings document (/siteSettings/public).
 * Merges gracefully with DEFAULT_SITE_SETTINGS for full backward compatibility.
 */
export async function fetchPublicSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings/public';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'public'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS;
    }

    const data = snap.data();
    const pickStr = (val: unknown, fallback: string, allowEmpty = false): string => {
      if (typeof val !== 'string') return fallback;
      if (allowEmpty) return val;
      return val.trim() ? val : fallback;
    };

    return {
      brandName: pickStr(data.brandName, DEFAULT_SITE_SETTINGS.brandName),
      brandSubname: pickStr(data.brandSubname, DEFAULT_SITE_SETTINGS.brandSubname, true),
      logoUrl:
        typeof data.logoUrl === 'string'
          ? sanitizeOptionalCoverUrl(data.logoUrl)
          : DEFAULT_SITE_SETTINGS.logoUrl,
      accentColor:
        typeof data.accentColor === 'string'
          ? sanitizeHexColor(data.accentColor, DEFAULT_SITE_SETTINGS.accentColor)
          : DEFAULT_SITE_SETTINGS.accentColor,
      accentSecondaryColor:
        typeof data.accentSecondaryColor === 'string'
          ? sanitizeHexColor(data.accentSecondaryColor, DEFAULT_SITE_SETTINGS.accentSecondaryColor)
          : DEFAULT_SITE_SETTINGS.accentSecondaryColor,
      backgroundColor:
        typeof data.backgroundColor === 'string'
          ? sanitizeHexColor(data.backgroundColor, DEFAULT_SITE_SETTINGS.backgroundColor)
          : DEFAULT_SITE_SETTINGS.backgroundColor,
      surfaceColor:
        typeof data.surfaceColor === 'string'
          ? sanitizeHexColor(data.surfaceColor, DEFAULT_SITE_SETTINGS.surfaceColor)
          : DEFAULT_SITE_SETTINGS.surfaceColor,
      heroBadge: pickStr(data.heroBadge, DEFAULT_SITE_SETTINGS.heroBadge),
      heroHeadline: pickStr(data.heroHeadline, DEFAULT_SITE_SETTINGS.heroHeadline),
      heroDescription: pickStr(data.heroDescription, DEFAULT_SITE_SETTINGS.heroDescription),
      heroPrimaryCtaLabel: pickStr(
        data.heroPrimaryCtaLabel,
        DEFAULT_SITE_SETTINGS.heroPrimaryCtaLabel
      ),
      heroSecondaryCtaLabel: pickStr(
        data.heroSecondaryCtaLabel,
        DEFAULT_SITE_SETTINGS.heroSecondaryCtaLabel
      ),
      heroImageUrl:
        typeof data.heroImageUrl === 'string'
          ? sanitizeOptionalCoverUrl(data.heroImageUrl)
          : DEFAULT_SITE_SETTINGS.heroImageUrl,
      heroScopeNote: pickStr(data.heroScopeNote, DEFAULT_SITE_SETTINGS.heroScopeNote, true),
      whatsappNumber:
        typeof data.whatsappNumber === 'string'
          ? sanitizeWhatsAppDigits(data.whatsappNumber)
          : '',
      defaultConsultationUrl:
        typeof data.defaultConsultationUrl === 'string'
          ? sanitizeOptionalHttpsUrl(data.defaultConsultationUrl)
          : '',
      instagramPersonal: pickStr(data.instagramPersonal, DEFAULT_SITE_SETTINGS.instagramPersonal),
      instagramBrand: pickStr(data.instagramBrand, DEFAULT_SITE_SETTINGS.instagramBrand),
      announcementEnabled:
        typeof data.announcementEnabled === 'boolean'
          ? data.announcementEnabled
          : DEFAULT_SITE_SETTINGS.announcementEnabled,
      announcementText: pickStr(
        data.announcementText,
        DEFAULT_SITE_SETTINGS.announcementText,
        true
      ),
      announcementLinkText: pickStr(
        data.announcementLinkText,
        DEFAULT_SITE_SETTINGS.announcementLinkText,
        true
      ),
      announcementLinkHref:
        typeof data.announcementLinkHref === 'string'
          ? sanitizeAnnouncementHref(data.announcementLinkHref)
          : DEFAULT_SITE_SETTINGS.announcementLinkHref,
      closingKicker: pickStr(data.closingKicker, DEFAULT_SITE_SETTINGS.closingKicker, true),
      closingHeadline: pickStr(data.closingHeadline, DEFAULT_SITE_SETTINGS.closingHeadline),
      closingDescription: pickStr(
        data.closingDescription,
        DEFAULT_SITE_SETTINGS.closingDescription
      ),
      closingPrimaryCtaLabel: pickStr(
        data.closingPrimaryCtaLabel,
        DEFAULT_SITE_SETTINGS.closingPrimaryCtaLabel
      ),
      footerTagline: pickStr(data.footerTagline, DEFAULT_SITE_SETTINGS.footerTagline),
      footerCopyright: pickStr(data.footerCopyright, DEFAULT_SITE_SETTINGS.footerCopyright),
      footerSubnote: pickStr(data.footerSubnote, DEFAULT_SITE_SETTINGS.footerSubnote, true),
      seoTitle: pickStr(data.seoTitle, DEFAULT_SITE_SETTINGS.seoTitle),
      seoDescription: pickStr(data.seoDescription, DEFAULT_SITE_SETTINGS.seoDescription),
      seoOgImage:
        typeof data.seoOgImage === 'string'
          ? sanitizeOptionalCoverUrl(data.seoOgImage)
          : DEFAULT_SITE_SETTINGS.seoOgImage,
      categories: Array.isArray(data.categories)
        ? sanitizeCategories(data.categories)
        : DEFAULT_SITE_SETTINGS.categories,
      homeSections: Array.isArray(data.homeSections)
        ? sanitizeHomeSections(data.homeSections)
        : DEFAULT_SITE_SETTINGS.homeSections,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Loads editorial sections (/siteContent/public): Why Programs, Learning Paths, FAQ.
 * Falls back cleanly to DEFAULT_SITE_CONTENT if not yet created.
 */
export async function fetchPublicSiteContent(): Promise<SiteContent> {
  const path = 'siteContent/public';
  try {
    const snap = await getDoc(doc(db, 'siteContent', 'public'));
    if (!snap.exists()) {
      return DEFAULT_SITE_CONTENT;
    }

    const data = snap.data();
    const whyPillars: WhyPillar[] = Array.isArray(data.whyPillars)
      ? data.whyPillars
          .filter((item): item is WhyPillar => Boolean(item && typeof item === 'object'))
          .map((p, idx) => ({
            number: typeof p.number === 'string' ? p.number : String(idx + 1).padStart(2, '0'),
            title: typeof p.title === 'string' ? p.title : '',
            description: typeof p.description === 'string' ? p.description : '',
          }))
          .filter((p) => p.title)
      : DEFAULT_SITE_CONTENT.whyPillars;

    const learningPaths: LearningPathTrack[] = Array.isArray(data.learningPaths)
      ? data.learningPaths
          .filter((item): item is LearningPathTrack => Boolean(item && typeof item === 'object'))
          .map((t) => ({
            category: typeof t.category === 'string' ? t.category : '',
            editorialTitle: typeof t.editorialTitle === 'string' ? t.editorialTitle : '',
            summary: typeof t.summary === 'string' ? t.summary : '',
            focusPoints: Array.isArray(t.focusPoints)
              ? t.focusPoints.filter((pt): pt is string => typeof pt === 'string')
              : [],
            courseIds: Array.isArray(t.courseIds)
              ? t.courseIds.filter((id): id is string => typeof id === 'string')
              : [],
          }))
          .filter((t) => t.category && t.editorialTitle)
      : DEFAULT_SITE_CONTENT.learningPaths;

    const faqItems: FaqItem[] = Array.isArray(data.faqItems)
      ? data.faqItems
          .filter((item): item is FaqItem => Boolean(item && typeof item === 'object'))
          .map((f, idx) => ({
            id: typeof f.id === 'string' && f.id ? f.id : `faq-${idx + 1}`,
            question: typeof f.question === 'string' ? f.question : '',
            answer: typeof f.answer === 'string' ? f.answer : '',
          }))
          .filter((f) => f.question && f.answer)
      : DEFAULT_SITE_CONTENT.faqItems;

    return {
      whyKicker:
        typeof data.whyKicker === 'string' ? data.whyKicker : DEFAULT_SITE_CONTENT.whyKicker,
      whyHeadline:
        typeof data.whyHeadline === 'string' && data.whyHeadline.trim()
          ? data.whyHeadline
          : DEFAULT_SITE_CONTENT.whyHeadline,
      whyDescription:
        typeof data.whyDescription === 'string'
          ? data.whyDescription
          : DEFAULT_SITE_CONTENT.whyDescription,
      whyNote: typeof data.whyNote === 'string' ? data.whyNote : DEFAULT_SITE_CONTENT.whyNote,
      whyPillars: whyPillars.length > 0 ? whyPillars : DEFAULT_SITE_CONTENT.whyPillars,
      learningPathKicker:
        typeof data.learningPathKicker === 'string'
          ? data.learningPathKicker
          : DEFAULT_SITE_CONTENT.learningPathKicker,
      learningPathHeadline:
        typeof data.learningPathHeadline === 'string' && data.learningPathHeadline.trim()
          ? data.learningPathHeadline
          : DEFAULT_SITE_CONTENT.learningPathHeadline,
      learningPathDescription:
        typeof data.learningPathDescription === 'string'
          ? data.learningPathDescription
          : DEFAULT_SITE_CONTENT.learningPathDescription,
      learningPaths:
        learningPaths.length > 0 ? learningPaths : DEFAULT_SITE_CONTENT.learningPaths,
      faqKicker:
        typeof data.faqKicker === 'string' ? data.faqKicker : DEFAULT_SITE_CONTENT.faqKicker,
      faqHeadline:
        typeof data.faqHeadline === 'string' && data.faqHeadline.trim()
          ? data.faqHeadline
          : DEFAULT_SITE_CONTENT.faqHeadline,
      faqDescription:
        typeof data.faqDescription === 'string'
          ? data.faqDescription
          : DEFAULT_SITE_CONTENT.faqDescription,
      faqItems: faqItems.length > 0 ? faqItems : DEFAULT_SITE_CONTENT.faqItems,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Admin CRUD: Create a new course document with a clean validated ID.
 */
export async function createCourseAsAdmin(input: CourseEditorInput): Promise<string> {
  const fields = buildValidatedCourseFields(input);
  const courseId =
    input.id && isSafeDocumentId(input.id.trim())
      ? input.id.trim()
      : slugifyCourseId(fields.title);

  const path = `courses/${courseId}`;
  try {
    await setDoc(doc(db, 'courses', courseId), {
      ...fields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return courseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Admin CRUD: Update an existing course document (preserves immutable createdAt).
 */
export async function updateCourseAsAdmin(
  courseId: string,
  input: CourseEditorInput
): Promise<void> {
  if (!isSafeDocumentId(courseId)) {
    throw new Error('معرّف الكورس غير صالح.');
  }
  const fields = buildValidatedCourseFields(input);
  const path = `courses/${courseId}`;
  try {
    await updateDoc(doc(db, 'courses', courseId), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Admin CRUD: Toggle course publish status.
 */
export async function toggleCoursePublishedAsAdmin(
  courseId: string,
  isPublished: boolean
): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await updateDoc(doc(db, 'courses', courseId), {
      isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Admin CRUD: Mark a single course as the featured diploma atomically.
 */
export async function setFeaturedCourseAsAdmin(
  targetCourseId: string,
  allCourses: Course[]
): Promise<void> {
  const batch = writeBatch(db);
  for (const course of allCourses) {
    if (course.id === targetCourseId && !course.isFeatured) {
      batch.update(doc(db, 'courses', course.id), {
        isFeatured: true,
        updatedAt: serverTimestamp(),
      });
    } else if (course.id !== targetCourseId && course.isFeatured) {
      batch.update(doc(db, 'courses', course.id), {
        isFeatured: false,
        updatedAt: serverTimestamp(),
      });
    }
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `courses/${targetCourseId}`);
  }
}

/**
 * Admin CRUD: Persist reordered course sortOrder and display codes atomically.
 */
export async function reorderCoursesAsAdmin(orderedCourses: Course[]): Promise<void> {
  const batch = writeBatch(db);
  orderedCourses.forEach((course, idx) => {
    const nextOrder = idx + 1;
    const nextCode = String(nextOrder).padStart(2, '0');
    batch.update(doc(db, 'courses', course.id), {
      sortOrder: nextOrder,
      code: nextCode,
      updatedAt: serverTimestamp(),
    });
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'courses/reorder');
  }
}

/**
 * Admin CRUD: Permanently delete a course document.
 */
export async function deleteCourseAsAdmin(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Admin CMS: Save /siteSettings/public.
 */
export async function saveSiteSettingsAsAdmin(settings: SiteSettings): Promise<void> {
  const path = 'siteSettings/public';
  const payload = sanitizeSiteSettingsPayload(settings);
  try {
    await setDoc(doc(db, 'siteSettings', 'public'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Admin CMS: Save /siteContent/public (Why Programs, Learning Paths, FAQ).
 */
export async function saveSiteContentAsAdmin(content: SiteContent): Promise<void> {
  const path = 'siteContent/public';
  const payload = sanitizeSiteContentPayload(content);
  try {
    await setDoc(doc(db, 'siteContent', 'public'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Admin Analytics: Fetch clickEvents (registration_click & whatsapp_click).
 * Strictly protected by firestore.rules (admin-only read).
 */
export async function fetchClickEventsAsAdmin(maxItems = 500): Promise<ClickEventRecord[]> {
  const path = 'clickEvents';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: docSnap.id,
        eventType:
          data.eventType === 'whatsapp_click' ? 'whatsapp_click' : 'registration_click',
        courseId: typeof data.courseId === 'string' ? data.courseId : '',
        courseTitle: typeof data.courseTitle === 'string' ? data.courseTitle : '',
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Records a write-only public conversion click event (registration or WhatsApp)
 * associated with a published course stored in Firestore.
 */
export async function recordClickEvent(
  eventType: ClickEventType,
  course: Course,
  isLiveInFirestore: boolean
): Promise<void> {
  if (!isLiveInFirestore || !isSafeDocumentId(course.id)) {
    return;
  }

  const path = 'clickEvents';
  try {
    await addDoc(collection(db, path), {
      eventType,
      courseId: course.id,
      courseTitle: clampText(course.title, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Administrator Authentication & Secure UID Authorization Helpers
 */
export async function signInAdminWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkAdminAuthorization(user: User): Promise<AdminAuthCheckResult> {
  const path = `admins/${user.uid}`;
  if (!user.emailVerified) {
    return {
      isAdmin: false,
      canBootstrapPrimaryOwner: false,
      uid: user.uid,
      email: user.email,
      record: null,
    };
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      const data = adminSnap.data() as AdminUserRecord;
      const activeAdmin = data.active === true && data.role === 'admin';
      return {
        isAdmin: activeAdmin,
        canBootstrapPrimaryOwner: false,
        uid: user.uid,
        email: user.email,
        record: data,
      };
    }

    return {
      isAdmin: false,
      canBootstrapPrimaryOwner:
        user.email?.toLowerCase() === PRIMARY_OWNER_EMAIL && user.emailVerified === true,
      uid: user.uid,
      email: user.email,
      record: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * One-time UID binding for the designated primary administrator account.
 * Strictly guarded by firestore.rules so no arbitrary user can self-promote.
 */
export async function bootstrapPrimaryAdminUid(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) {
    throw new Error('Verified Google Sign-In is required to authorize the primary administrator.');
  }
  const path = `admins/${user.uid}`;
  try {
    await setDoc(doc(db, 'admins', user.uid), {
      uid: user.uid,
      email: clampText(user.email, 254),
      role: 'admin',
      active: true,
      grantedBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface SeedStatusSnapshot {
  totalCoursesFound: number;
  publishedCoursesFound: number;
  existingCourseIds: string[];
  missingCourseIds: string[];
  siteSettingsExists: boolean;
  siteContentExists: boolean;
}

export interface SeedExecutionReport {
  coursesCreated: number;
  coursesSkipped: number;
  settingsCreated: boolean;
  settingsSkipped: boolean;
  contentCreated: boolean;
  contentSkipped: boolean;
}

/**
 * Admin-only inspection of current seeded records in Firestore.
 */
export async function inspectFirestoreSeedStatusAsAdmin(): Promise<SeedStatusSnapshot> {
  try {
    const [coursesSnap, settingsSnap, contentSnap] = await Promise.all([
      getDocs(query(collection(db, 'courses'), limit(100))),
      getDoc(doc(db, 'siteSettings', 'public')),
      getDoc(doc(db, 'siteContent', 'public')),
    ]);

    const existingCourseIds = coursesSnap.docs.map((d) => d.id);
    const existingSet = new Set(existingCourseIds);
    const publishedCoursesFound = coursesSnap.docs.filter(
      (d) => d.data().isPublished === true
    ).length;
    const missingCourseIds = COURSES.map((c) => c.id).filter((id) => !existingSet.has(id));

    return {
      totalCoursesFound: coursesSnap.size,
      publishedCoursesFound,
      existingCourseIds,
      missingCourseIds,
      siteSettingsExists: settingsSnap.exists(),
      siteContentExists: contentSnap.exists(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses+siteSettings+siteContent');
  }
}

/**
 * Explicit, strictly idempotent admin-only seeding helper.
 * Creates ONLY missing records among the 8 initial courses, siteSettings/public, and siteContent/public.
 */
export async function seedInitialCatalogAsAdmin(): Promise<SeedExecutionReport> {
  const status = await inspectFirestoreSeedStatusAsAdmin();
  const existingSet = new Set(status.existingCourseIds);

  const batch = writeBatch(db);
  let coursesCreated = 0;
  let coursesSkipped = 0;

  for (const course of COURSES) {
    if (existingSet.has(course.id)) {
      coursesSkipped += 1;
      continue;
    }

    const courseRef = doc(db, 'courses', course.id);
    batch.set(courseRef, {
      code: clampText(course.code, 10),
      title: clampText(course.title, 160),
      category: course.category,
      instructor: clampText(course.instructor, 100),
      duration: clampText(course.duration, 80),
      price: clampText(course.price, 60),
      badge: clampText(course.badge ?? '', 50),
      summary: clampText(course.summary, 500),
      highlights: sanitizeHighlights(course.highlights),
      coverImageUrl: sanitizeOptionalCoverUrl(course.coverImageUrl),
      visualKind: course.visualKind,
      coverAlt: clampText(course.coverAlt, 240),
      referralUrl: sanitizeOptionalHttpsUrl(course.referralUrl),
      registrationLabel: clampText(course.registrationLabel, 60),
      isPublished: true,
      isFeatured: course.isFeatured,
      sortOrder: course.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    coursesCreated += 1;
  }

  let settingsCreated = false;
  let settingsSkipped = false;

  if (status.siteSettingsExists) {
    settingsSkipped = true;
  } else {
    const settingsRef = doc(db, 'siteSettings', 'public');
    batch.set(settingsRef, {
      ...sanitizeSiteSettingsPayload(DEFAULT_SITE_SETTINGS),
      updatedAt: serverTimestamp(),
    });
    settingsCreated = true;
  }

  let contentCreated = false;
  let contentSkipped = false;

  if (status.siteContentExists) {
    contentSkipped = true;
  } else {
    const contentRef = doc(db, 'siteContent', 'public');
    batch.set(contentRef, {
      ...sanitizeSiteContentPayload(DEFAULT_SITE_CONTENT),
      updatedAt: serverTimestamp(),
    });
    contentCreated = true;
  }

  if (coursesCreated === 0 && !settingsCreated && !contentCreated) {
    return {
      coursesCreated,
      coursesSkipped,
      settingsCreated,
      settingsSkipped,
      contentCreated,
      contentSkipped,
    };
  }

  try {
    await batch.commit();
    return {
      coursesCreated,
      coursesSkipped,
      settingsCreated,
      settingsSkipped,
      contentCreated,
      contentSkipped,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'courses+siteSettings+siteContent');
  }
}
