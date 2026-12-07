import { useEffect, useMemo, useRef, useState } from 'react';
import {
  COURSES,
  DEFAULT_HOME_SECTIONS,
  type Course,
  type CourseCategory,
  type FilterTab,
  type HomeSectionId,
  type SiteContent,
  type SiteSettings,
} from '../data/courses';
import { recordClickEvent } from '../services/firestoreService';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { FeaturedCourseSection } from './FeaturedCourseSection';
import { CourseCatalogSection } from './CourseCatalogSection';
import { WhyProgramsSection } from './WhyProgramsSection';
import { LearningPathSection } from './LearningPathSection';
import { FaqSection } from './FaqSection';
import { ClosingCtaSection, SiteFooter } from './ClosingAndFooter';
import {
  ActionChannelModal,
  CourseDetailModal,
  type ActionModalState,
} from './CourseModals';

interface PublicSiteViewProps {
  courses: Course[];
  siteSettings: SiteSettings;
  siteContent: SiteContent;
  isCoursesLiveInFirestore: boolean;
  previewMode?: boolean;
  onOpenAdmin?: () => void;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function PublicSiteView({
  courses,
  siteSettings,
  siteContent,
  isCoursesLiveInFirestore,
  previewMode = false,
  onOpenAdmin,
}: PublicSiteViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [actionModal, setActionModal] = useState<ActionModalState>(null);

  // Sync theme CSS custom properties on the scoped site container (works identically in live & preview)
  useEffect(() => {
    const target = previewMode ? containerRef.current : document.documentElement;
    if (!target) return;
    target.style.setProperty('--arven-bg', siteSettings.backgroundColor || '#090B10');
    target.style.setProperty('--arven-surface', siteSettings.surfaceColor || '#111520');
    target.style.setProperty('--arven-accent', siteSettings.accentColor || '#F6D58A');
    target.style.setProperty(
      '--arven-accent-secondary',
      siteSettings.accentSecondaryColor || '#F59E0B'
    );
  }, [
    previewMode,
    siteSettings.backgroundColor,
    siteSettings.surfaceColor,
    siteSettings.accentColor,
    siteSettings.accentSecondaryColor,
  ]);

  // Sync live document SEO metadata (skip in draft preview mode)
  useEffect(() => {
    if (previewMode || typeof document === 'undefined') return;
    if (siteSettings.seoTitle) {
      document.title = siteSettings.seoTitle;
      setMetaTag('meta[property="og:title"]', 'property', 'og:title', siteSettings.seoTitle);
    }
    if (siteSettings.seoDescription) {
      setMetaTag(
        'meta[name="description"]',
        'name',
        'description',
        siteSettings.seoDescription
      );
      setMetaTag(
        'meta[property="og:description"]',
        'property',
        'og:description',
        siteSettings.seoDescription
      );
    }
    if (siteSettings.seoOgImage) {
      setMetaTag('meta[property="og:image"]', 'property', 'og:image', siteSettings.seoOgImage);
    }
  }, [previewMode, siteSettings.seoTitle, siteSettings.seoDescription, siteSettings.seoOgImage]);

  // In preview mode, show only published courses so preview matches the real public experience
  const visibleCourses = useMemo(
    () => (previewMode ? courses.filter((c) => c.isPublished) : courses),
    [courses, previewMode]
  );

  const featuredCourse = useMemo(
    () =>
      visibleCourses.find((course) => course.isFeatured || course.featured) ??
      visibleCourses[0] ??
      COURSES[0],
    [visibleCourses]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CourseCategory, number> = {};
    for (const cat of siteSettings.categories) {
      counts[cat] = 0;
    }
    for (const course of visibleCourses) {
      counts[course.category] = (counts[course.category] ?? 0) + 1;
    }
    return counts;
  }, [visibleCourses, siteSettings.categories]);

  const filteredCourses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return visibleCourses.filter((course) => {
      const matchesTab = activeTab === 'الكل' || course.category === activeTab;
      if (!matchesTab) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        course.title,
        course.category,
        course.instructor,
        course.duration,
        course.price,
        course.badge ?? '',
        course.description,
        ...course.highlights,
        ...course.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [visibleCourses, activeTab, searchQuery]);

  const scrollToSection = (sectionId: string) => {
    const root = previewMode ? containerRef.current : document;
    const el = root?.querySelector(`#${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToCategory = (category: CourseCategory) => {
    setActiveTab(category);
    setSearchQuery('');
    scrollToSection('programs');
  };

  const handleOpenRegistration = (course: Course) => {
    setSelectedCourse(null);
    setActionModal({ type: 'registration', course });
    if (!previewMode) {
      void recordClickEvent('registration_click', course, isCoursesLiveInFirestore).catch(() => {
        // Non-blocking analytics tracking; structured error already logged.
      });
    }
  };

  const handleOpenWhatsApp = (course: Course) => {
    setSelectedCourse(null);
    setActionModal({ type: 'whatsapp', course });
    if (!previewMode) {
      void recordClickEvent('whatsapp_click', course, isCoursesLiveInFirestore).catch(() => {
        // Non-blocking analytics tracking; structured error already logged.
      });
    }
  };

  const handleOpenConsultation = () => {
    setSelectedCourse(null);
    setActionModal({ type: 'consultation' });
  };

  const sections =
    siteSettings.homeSections && siteSettings.homeSections.length > 0
      ? siteSettings.homeSections
      : DEFAULT_HOME_SECTIONS;

  const renderSection = (sectionId: HomeSectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <HeroSection
            key="hero"
            featuredCourse={featuredCourse}
            siteSettings={siteSettings}
            totalCourses={visibleCourses.length}
            categoryCounts={categoryCounts}
            onSelectCourse={setSelectedCourse}
            onJumpToCategory={handleJumpToCategory}
            onOpenConsultation={handleOpenConsultation}
          />
        );
      case 'featured':
        return (
          <FeaturedCourseSection
            key="featured"
            course={featuredCourse}
            onOpenDetails={setSelectedCourse}
            onOpenRegistration={handleOpenRegistration}
          />
        );
      case 'catalog':
        return (
          <CourseCatalogSection
            key="catalog"
            courses={filteredCourses}
            categories={siteSettings.categories}
            activeTab={activeTab}
            searchQuery={searchQuery}
            onTabChange={setActiveTab}
            onSearchChange={setSearchQuery}
            onOpenDetails={setSelectedCourse}
            onOpenRegistration={handleOpenRegistration}
            onOpenWhatsApp={handleOpenWhatsApp}
          />
        );
      case 'why':
        return <WhyProgramsSection key="why" siteContent={siteContent} />;
      case 'learningPath':
        return (
          <LearningPathSection
            key="learningPath"
            courses={visibleCourses}
            siteContent={siteContent}
            onSelectCourse={setSelectedCourse}
            onExploreCategoryInCatalog={handleJumpToCategory}
          />
        );
      case 'faq':
        return <FaqSection key="faq" siteContent={siteContent} />;
      case 'closing':
        return (
          <ClosingCtaSection
            key="closing"
            siteSettings={siteSettings}
            onOpenConsultation={handleOpenConsultation}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[var(--arven-bg)] text-[#F8FAFC]"
    >
      <Navbar siteSettings={siteSettings} onOpenContact={handleOpenConsultation} />

      <main>
        {sections.filter((sec) => sec.visible).map((sec) => renderSection(sec.id))}
      </main>

      <SiteFooter
        siteSettings={siteSettings}
        onOpenAdmin={previewMode ? undefined : onOpenAdmin}
      />

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onOpenRegistration={handleOpenRegistration}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      <ActionChannelModal
        actionState={actionModal}
        siteSettings={siteSettings}
        onClose={() => setActionModal(null)}
        onJumpToLearningPath={() => scrollToSection('learning-path')}
      />
    </div>
  );
}
