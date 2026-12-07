import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  COURSES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  type Course,
  type SiteContent,
  type SiteSettings,
} from './data/courses';
import {
  fetchPublicSiteContent,
  fetchPublicSiteSettings,
  fetchPublishedCourses,
} from './services/firestoreService';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary';
import { InitialSeedUtility } from './components/InitialSeedUtility';
import { PublicSiteView } from './components/PublicSiteView';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppRoute = 'public' | 'admin' | 'setup';

function resolveCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return 'public';
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (params.get('setup') === '1') return 'setup';
  if (path === '/admin' || params.get('admin') === '1') return 'admin';
  return 'public';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveCurrentRoute());
  const [courses, setCourses] = useState<Course[]>(COURSES);
  const [isCoursesLiveInFirestore, setIsCoursesLiveInFirestore] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const loadPublicFirebaseData = useCallback(async () => {
    try {
      const [coursesResult, settingsResult, contentResult] = await Promise.all([
        fetchPublishedCourses(),
        fetchPublicSiteSettings(),
        fetchPublicSiteContent(),
      ]);

      setCourses(coursesResult.courses);
      setIsCoursesLiveInFirestore(coursesResult.isLiveFromFirestore);
      setSiteSettings(settingsResult);
      setSiteContent(contentResult);
    } catch (error) {
      // Structured diagnostics are already emitted by handleFirestoreError;
      // preserve approved public catalog fallback without disrupting visitors.
      console.warn('Using bundled ARVEN public catalog fallback:', error);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveCurrentRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (route !== 'public') return;
    void loadPublicFirebaseData();
  }, [route, loadPublicFirebaseData]);

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    if (typeof window !== 'undefined') {
      const targetUrl =
        nextRoute === 'admin' ? '/admin' : nextRoute === 'setup' ? '/?setup=1' : '/';
      window.history.pushState({}, '', targetUrl);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setRoute(nextRoute);
  }, []);

  if (route === 'setup') {
    return (
      <FirebaseErrorBoundary>
        <InitialSeedUtility />
      </FirebaseErrorBoundary>
    );
  }

  if (route === 'admin') {
    return (
      <FirebaseErrorBoundary>
        <MotionConfig reducedMotion="user">
          <AdminDashboard
            onBackToSite={() => navigateTo('public')}
            onDataMutated={() => {
              void loadPublicFirebaseData();
            }}
          />
        </MotionConfig>
      </FirebaseErrorBoundary>
    );
  }

  return (
    <FirebaseErrorBoundary>
      <MotionConfig reducedMotion="user">
        <PublicSiteView
          courses={courses}
          siteSettings={siteSettings}
          siteContent={siteContent}
          isCoursesLiveInFirestore={isCoursesLiveInFirestore}
          onOpenAdmin={() => navigateTo('admin')}
        />
      </MotionConfig>
    </FirebaseErrorBoundary>
  );
}
