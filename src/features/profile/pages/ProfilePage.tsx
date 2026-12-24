import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import Loader from '@/shared/ui/Loader';
import SeoMeta from '@/shared/seo/SeoMeta';
import { useProfilePage } from '../hooks/useProfilePage';
import { ProfileBackground } from '../components/ProfileBackground';
import { ProfileHeader } from '../components/ProfileHeader';
import { QuickActions } from '../components/QuickActions';
import { SubscriptionCard } from '../components/SubscriptionCard';

const ProfileEditModal = lazy(() => import('../components/ProfileEditModal').then(m => ({ default: m.ProfileEditModal })));
const PasswordChangeModal = lazy(() => import('../components/PasswordChangeModal').then(m => ({ default: m.PasswordChangeModal })));
const BillingHistoryModal = lazy(() => import('../components/BillingHistoryModal').then(m => ({ default: m.BillingHistoryModal })));

export default function ProfilePage() {
  const { t } = useTranslation('db');
  const {
    profile,
    isLoading,
    isRetrying,
    retry,
    subscription,
    activeModal,
    hasOpened,
    openModal,
    closeModal,
    manageSubscription,
    handleSignOut,
    signOutError
  } = useProfilePage();

  if (isLoading) return <Loader fullScreen text={t('common.loading')} />;

  // A failed background refresh keeps the profile that is already on screen.
  if (!profile) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-danger font-heading text-2xl mb-4">{t('profile.errors.unknown_error')}</h2>
        <button type="button" onClick={retry} disabled={isRetrying} className="ui-button-primary mb-4 disabled:opacity-50">
          {t('stats.actions.retry')}
        </button>
        <button
          type="button"
          onClick={handleSignOut}
          className="px-6 py-3 bg-surface border border-borderClient rounded-xl font-bold hover:bg-hover transition-colors"
        >
          {t('header.logout')}
        </button>
        {signOutError && <p role="alert" className="text-danger mt-4">{signOutError}</p>}
      </div>
    );
  }

  // A subscription from before the free launch must stay visible: it can still be charged.
  const showBilling = PAYMENTS_ENABLED || Boolean(subscription.paidSubscriptions?.length);

  return (
    <div className="bg-body sm:py-6 sm:px-4 md:px-8 pb-16 relative min-h-[100dvh] overflow-hidden">
      <SeoMeta title={t('profile.title')} description={t('profile.title')} />
      
      <ProfileBackground />

      <div className="max-w-[768px] mx-auto flex flex-col gap-6 sm:gap-8 relative z-10">
        <div className="animate-slide-up-fade">
          <ProfileHeader profile={profile} />
        </div>
        
        <div className="animate-slide-up-fade [animation-delay:100ms]">
          <QuickActions 
            onEditClick={() => openModal('edit')} 
            onChangePasswordClick={() => openModal('password')}
            onBillingClick={showBilling ? () => openModal('billing') : undefined}
          />
        </div>
        
        {showBilling && (
          <div className="animate-slide-up-fade [animation-delay:200ms] mt-2">
            <SubscriptionCard
              subscription={subscription}
              onManage={manageSubscription}
              isCancelling={false}
            />
          </div>
        )}
      </div>

      <Suspense fallback={null}>
        {hasOpened('edit') && (
          <ProfileEditModal 
            isOpen={activeModal === 'edit'} 
            onClose={closeModal} 
          />
        )}

        {hasOpened('password') && (
          <PasswordChangeModal
            isOpen={activeModal === 'password'}
            onClose={closeModal}
          />
        )}

        {hasOpened('billing') && (
          <BillingHistoryModal
            isOpen={activeModal === 'billing'}
            onClose={closeModal}
          />
        )}
      </Suspense>
    </div>
  );
}
