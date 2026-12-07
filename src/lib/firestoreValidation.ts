import {
  DEFAULT_CATEGORIES,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  type CourseVisualKind,
  type FaqItem,
  type HomeSectionConfig,
  type HomeSectionId,
  type LearningPathTrack,
  type SiteContent,
  type SiteSettings,
  type WhyPillar,
} from '../data/courses';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 * and firestore.rules to enforce defensive payload constraints client-side.
 */
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  whatsappPattern: /^[0-9]{0,20}$/,
  httpsUrlPattern: /^https:\/\/.+/,
  assetPathPattern: /^\/src\/assets\/.+/,
  announcementAnchorPattern: /^#[a-zA-Z0-9_-]+$/,
  hexColorPattern: /^#[0-9a-fA-F]{6}$/,
  course: {
    codeMax: 10,
    titleMin: 2,
    titleMax: 160,
    categoryMin: 2,
    categoryMax: 60,
    instructorMin: 2,
    instructorMax: 100,
    durationMin: 2,
    durationMax: 80,
    priceMin: 1,
    priceMax: 60,
    badgeMax: 50,
    summaryMin: 10,
    summaryMax: 500,
    highlightsMaxItems: 10,
    highlightItemMax: 200,
    coverImageUrlMax: 1000,
    coverAltMin: 4,
    coverAltMax: 240,
    referralUrlMax: 500,
    registrationLabelMin: 2,
    registrationLabelMax: 60,
    sortOrderMin: 0,
    sortOrderMax: 1000,
  },
  siteSettings: {
    brandNameMax: 80,
    brandSubnameMax: 40,
    heroBadgeMax: 120,
    heroHeadlineMax: 200,
    heroDescriptionMax: 400,
    heroCtaMax: 80,
    heroScopeNoteMax: 160,
    whatsappMax: 24,
    instagramMax: 60,
    announcementTextMax: 240,
    announcementLinkTextMax: 80,
    announcementLinkHrefMax: 120,
    closingKickerMax: 120,
    closingHeadlineMax: 200,
    closingDescriptionMax: 400,
    closingPrimaryCtaLabelMax: 80,
    footerTaglineMax: 240,
    footerCopyrightMax: 160,
    footerSubnoteMax: 160,
    seoTitleMax: 160,
    seoDescriptionMax: 320,
    categoriesMax: 12,
    homeSectionsMax: 10,
  },
  clickEvent: {
    courseIdMin: 2,
    courseIdMax: 128,
    courseTitleMin: 2,
    courseTitleMax: 160,
  },
} as const;

export const ALLOWED_VISUAL_KINDS: readonly CourseVisualKind[] = [
  'photo',
  'artwork-cinema',
  'artwork-language',
];

export const VALID_HOME_SECTION_IDS: readonly HomeSectionId[] = [
  'hero',
  'featured',
  'catalog',
  'why',
  'learningPath',
  'faq',
  'closing',
];

export function clampText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isSafeDocumentId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && BLUEPRINT_LIMITS.idPattern.test(id);
}

export function slugifyCourseId(input: string): string {
  const normalized = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

  if (normalized.length >= 2 && isSafeDocumentId(normalized)) {
    return normalized;
  }

  return `course-${Date.now().toString(36)}`;
}

export function sanitizeHexColor(value: string, fallback: string): string {
  const trimmed = value.trim();
  return BLUEPRINT_LIMITS.hexColorPattern.test(trimmed) ? trimmed : fallback;
}

export function sanitizeOptionalHttpsUrl(url: string): string {
  const trimmed = clampText(url, BLUEPRINT_LIMITS.course.referralUrlMax);
  if (!trimmed) return '';
  return BLUEPRINT_LIMITS.httpsUrlPattern.test(trimmed) ? trimmed : '';
}

export function sanitizeOptionalCoverUrl(url: string): string {
  const trimmed = clampText(url, BLUEPRINT_LIMITS.course.coverImageUrlMax);
  if (!trimmed) return '';
  if (
    BLUEPRINT_LIMITS.httpsUrlPattern.test(trimmed) ||
    BLUEPRINT_LIMITS.assetPathPattern.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export function sanitizeWhatsAppDigits(input: string): string {
  const digits = input.replace(/[^\d]/g, '').slice(0, 20);
  return BLUEPRINT_LIMITS.whatsappPattern.test(digits) ? digits : '';
}

export function sanitizeAnnouncementHref(href: string): string {
  const trimmed = clampText(href, BLUEPRINT_LIMITS.siteSettings.announcementLinkHrefMax);
  if (!trimmed) return '';
  if (
    BLUEPRINT_LIMITS.announcementAnchorPattern.test(trimmed) ||
    BLUEPRINT_LIMITS.httpsUrlPattern.test(trimmed)
  ) {
    return trimmed;
  }
  return '#featured-diploma';
}

export function sanitizeHighlights(items: string[]): string[] {
  return items
    .map((item) => clampText(item, BLUEPRINT_LIMITS.course.highlightItemMax))
    .filter(Boolean)
    .slice(0, BLUEPRINT_LIMITS.course.highlightsMaxItems);
}

export function sanitizeCategories(items: unknown): string[] {
  if (!Array.isArray(items)) return [...DEFAULT_CATEGORIES];
  const unique: string[] = [];
  for (const raw of items) {
    if (typeof raw !== 'string') continue;
    const cleaned = clampText(raw, BLUEPRINT_LIMITS.course.categoryMax);
    if (cleaned.length >= BLUEPRINT_LIMITS.course.categoryMin && !unique.includes(cleaned)) {
      unique.push(cleaned);
    }
    if (unique.length >= BLUEPRINT_LIMITS.siteSettings.categoriesMax) break;
  }
  return unique.length > 0 ? unique : [...DEFAULT_CATEGORIES];
}

export function sanitizeHomeSections(items: unknown): HomeSectionConfig[] {
  const defaultMap = new Map(DEFAULT_HOME_SECTIONS.map((sec) => [sec.id, sec]));
  if (!Array.isArray(items) || items.length === 0) {
    return DEFAULT_HOME_SECTIONS.map((s) => ({ ...s }));
  }

  const seen = new Set<HomeSectionId>();
  const result: HomeSectionConfig[] = [];

  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const candidate = raw as Partial<HomeSectionConfig>;
    const id = candidate.id as HomeSectionId;
    if (!VALID_HOME_SECTION_IDS.includes(id) || seen.has(id)) continue;
    const fallback = defaultMap.get(id)!;
    seen.add(id);
    result.push({
      id,
      label:
        typeof candidate.label === 'string' && candidate.label.trim()
          ? clampText(candidate.label, 80)
          : fallback.label,
      visible: typeof candidate.visible === 'boolean' ? candidate.visible : true,
    });
  }

  for (const fallback of DEFAULT_HOME_SECTIONS) {
    if (!seen.has(fallback.id)) {
      result.push({ ...fallback });
    }
  }

  return result;
}

export function sanitizeSiteSettingsPayload(settings: SiteSettings): Record<string, unknown> {
  return {
    brandName:
      clampText(settings.brandName, BLUEPRINT_LIMITS.siteSettings.brandNameMax) ||
      DEFAULT_SITE_SETTINGS.brandName,
    brandSubname: clampText(settings.brandSubname, BLUEPRINT_LIMITS.siteSettings.brandSubnameMax),
    logoUrl: sanitizeOptionalCoverUrl(settings.logoUrl),
    accentColor: sanitizeHexColor(settings.accentColor, DEFAULT_SITE_SETTINGS.accentColor),
    accentSecondaryColor: sanitizeHexColor(
      settings.accentSecondaryColor,
      DEFAULT_SITE_SETTINGS.accentSecondaryColor
    ),
    backgroundColor: sanitizeHexColor(
      settings.backgroundColor,
      DEFAULT_SITE_SETTINGS.backgroundColor
    ),
    surfaceColor: sanitizeHexColor(settings.surfaceColor, DEFAULT_SITE_SETTINGS.surfaceColor),
    heroBadge:
      clampText(settings.heroBadge, BLUEPRINT_LIMITS.siteSettings.heroBadgeMax) ||
      DEFAULT_SITE_SETTINGS.heroBadge,
    heroHeadline:
      clampText(settings.heroHeadline, BLUEPRINT_LIMITS.siteSettings.heroHeadlineMax) ||
      DEFAULT_SITE_SETTINGS.heroHeadline,
    heroDescription:
      clampText(settings.heroDescription, BLUEPRINT_LIMITS.siteSettings.heroDescriptionMax) ||
      DEFAULT_SITE_SETTINGS.heroDescription,
    heroPrimaryCtaLabel:
      clampText(settings.heroPrimaryCtaLabel, BLUEPRINT_LIMITS.siteSettings.heroCtaMax) ||
      DEFAULT_SITE_SETTINGS.heroPrimaryCtaLabel,
    heroSecondaryCtaLabel:
      clampText(settings.heroSecondaryCtaLabel, BLUEPRINT_LIMITS.siteSettings.heroCtaMax) ||
      DEFAULT_SITE_SETTINGS.heroSecondaryCtaLabel,
    heroImageUrl: sanitizeOptionalCoverUrl(settings.heroImageUrl),
    heroScopeNote: clampText(settings.heroScopeNote, BLUEPRINT_LIMITS.siteSettings.heroScopeNoteMax),
    whatsappNumber: sanitizeWhatsAppDigits(settings.whatsappNumber),
    defaultConsultationUrl: sanitizeOptionalHttpsUrl(settings.defaultConsultationUrl),
    instagramPersonal:
      clampText(settings.instagramPersonal, BLUEPRINT_LIMITS.siteSettings.instagramMax) ||
      DEFAULT_SITE_SETTINGS.instagramPersonal,
    instagramBrand:
      clampText(settings.instagramBrand, BLUEPRINT_LIMITS.siteSettings.instagramMax) ||
      DEFAULT_SITE_SETTINGS.instagramBrand,
    announcementEnabled: Boolean(settings.announcementEnabled),
    announcementText: clampText(
      settings.announcementText,
      BLUEPRINT_LIMITS.siteSettings.announcementTextMax
    ),
    announcementLinkText: clampText(
      settings.announcementLinkText,
      BLUEPRINT_LIMITS.siteSettings.announcementLinkTextMax
    ),
    announcementLinkHref: sanitizeAnnouncementHref(settings.announcementLinkHref),
    closingKicker: clampText(settings.closingKicker, BLUEPRINT_LIMITS.siteSettings.closingKickerMax),
    closingHeadline: clampText(
      settings.closingHeadline,
      BLUEPRINT_LIMITS.siteSettings.closingHeadlineMax
    ),
    closingDescription: clampText(
      settings.closingDescription,
      BLUEPRINT_LIMITS.siteSettings.closingDescriptionMax
    ),
    closingPrimaryCtaLabel: clampText(
      settings.closingPrimaryCtaLabel,
      BLUEPRINT_LIMITS.siteSettings.closingPrimaryCtaLabelMax
    ),
    footerTagline: clampText(settings.footerTagline, BLUEPRINT_LIMITS.siteSettings.footerTaglineMax),
    footerCopyright: clampText(
      settings.footerCopyright,
      BLUEPRINT_LIMITS.siteSettings.footerCopyrightMax
    ),
    footerSubnote: clampText(settings.footerSubnote, BLUEPRINT_LIMITS.siteSettings.footerSubnoteMax),
    seoTitle: clampText(settings.seoTitle, BLUEPRINT_LIMITS.siteSettings.seoTitleMax),
    seoDescription: clampText(
      settings.seoDescription,
      BLUEPRINT_LIMITS.siteSettings.seoDescriptionMax
    ),
    seoOgImage: sanitizeOptionalCoverUrl(settings.seoOgImage),
    categories: sanitizeCategories(settings.categories),
    homeSections: sanitizeHomeSections(settings.homeSections),
  };
}

export function sanitizeSiteContentPayload(content: SiteContent): Record<string, unknown> {
  const whyPillars: WhyPillar[] = (Array.isArray(content.whyPillars) ? content.whyPillars : [])
    .slice(0, 10)
    .map((pillar, idx) => ({
      number: clampText(pillar.number || String(idx + 1).padStart(2, '0'), 10),
      title: clampText(pillar.title || '', 120),
      description: clampText(pillar.description || '', 360),
    }))
    .filter((p) => p.title.length >= 2);

  const learningPaths: LearningPathTrack[] = (
    Array.isArray(content.learningPaths) ? content.learningPaths : []
  )
    .slice(0, 12)
    .map((track) => ({
      category: clampText(track.category || '', 60),
      editorialTitle: clampText(track.editorialTitle || '', 120),
      summary: clampText(track.summary || '', 360),
      focusPoints: (Array.isArray(track.focusPoints) ? track.focusPoints : [])
        .map((pt) => clampText(String(pt || ''), 160))
        .filter(Boolean)
        .slice(0, 8),
      courseIds: (Array.isArray(track.courseIds) ? track.courseIds : [])
        .map((id) => clampText(String(id || ''), 128))
        .filter((id) => isSafeDocumentId(id))
        .slice(0, 20),
    }))
    .filter((t) => t.category.length >= 2 && t.editorialTitle.length >= 2);

  const faqItems: FaqItem[] = (Array.isArray(content.faqItems) ? content.faqItems : [])
    .slice(0, 30)
    .map((item, idx) => ({
      id: isSafeDocumentId(item.id || '') ? item.id : `faq-${idx + 1}`,
      question: clampText(item.question || '', 220),
      answer: clampText(item.answer || '', 800),
    }))
    .filter((f) => f.question.length >= 3 && f.answer.length >= 3);

  return {
    whyKicker: clampText(content.whyKicker, 120),
    whyHeadline: clampText(content.whyHeadline, 180) || DEFAULT_SITE_CONTENT.whyHeadline,
    whyDescription: clampText(content.whyDescription, 500),
    whyNote: clampText(content.whyNote, 400),
    whyPillars,
    learningPathKicker: clampText(content.learningPathKicker, 120),
    learningPathHeadline:
      clampText(content.learningPathHeadline, 180) || DEFAULT_SITE_CONTENT.learningPathHeadline,
    learningPathDescription: clampText(content.learningPathDescription, 400),
    learningPaths,
    faqKicker: clampText(content.faqKicker, 120),
    faqHeadline: clampText(content.faqHeadline, 180) || DEFAULT_SITE_CONTENT.faqHeadline,
    faqDescription: clampText(content.faqDescription, 400),
    faqItems,
  };
}
