import { Suspense, useEffect, lazy } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { useAuth } from '@/features/auth/context/useAuth';
import Footer from './Footer';
import Header from './Header';
import Loader from '@/shared/ui/Loader';
import { useUserConsent } from '@/features/consent/hooks/useUserConsent';
import { useTimeTracker } from '@/features/stats/hooks/useTimeTracker';

const RodoModal = lazy(() => import('@/features/consent/components/RodoModal'));
const CookieBanner = lazy(() => import('@/features/consent/components/CookieBanner'));
const FeedbackWidget = lazy(() => import('@/features/feedbackWidget/components/FeedbackWidget'));

export default function MainLayout() {
  const { t } = useTranslation('db');
  const { session } = useAuth();
  const { pathname } = useLocation();
  
  const {
    showRodoModal,
    hasConsent,
    authReady,
    handleAcceptRodo,
    handleDeclineRodo
  } = useUserConsent();
  
  useTimeTracker();
  
  useEffect(() => {
    // A new page starts at its top; gliding there would show the old position first.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const onAccept = async () => {
    try {
      await handleAcceptRodo();
    } catch {
      alert(t('layout.errors.save_failed'));
    }
  };

  const onDecline = async () => {
    try {
      await handleDeclineRodo();
    } catch {
      alert(t('auth.errors.generic'));
    }
  };

  const isAdmin = pathname.startsWith(ROUTES.admin);

  return (
    <div className={`flex flex-col w-full bg-body text-textMain transition-colors duration-300 ${isAdmin ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}>
      <Header />
      <main className={`flex-1 w-full flex flex-col relative px-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] ${isAdmin ? 'min-h-0' : 'pt-6 md:pt-8 pb-8 md:pb-10'}`}>
        <div className={`w-full mx-auto flex-1 flex flex-col justify-start ${isAdmin ? 'max-w-none px-0 min-h-0' : 'max-w-[1440px] px-4 lg:px-8'}`}>
          <Suspense fallback={<Loader fullScreen={true} text={t('layout.loading')} />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      
      {!isAdmin && <Footer />}

      <Suspense fallback={null}>
        <CookieBanner />
        {authReady && session && hasConsent && !isAdmin && <FeedbackWidget />}
        {authReady && session && showRodoModal && <RodoModal onAccept={onAccept} onDecline={() => void onDecline()} />}
      </Suspense>
    </div>
  );
}