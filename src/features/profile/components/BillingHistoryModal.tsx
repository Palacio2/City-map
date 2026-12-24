import { useEffect, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useDialog } from '@/shared/hooks/useDialog';
import Loader from '@/shared/ui/Loader';
import { useBillingHistory } from '../hooks/useBillingHistory';
import { useSheetTransition } from '../hooks/useSheetTransition';
import type { ProfileModalProps } from '../types';
import { BillingHistorySection } from './BillingHistorySection';
import { CancelModal } from './CancelModal';
import { SubscriptionCard } from './SubscriptionCard';

export const BillingHistoryModal = ({ isOpen, onClose }: ProfileModalProps) => {
  const { t } = useTranslation('db');
  const navigate = useNavigate();
  const { isVisible, isClosing, close } = useSheetTransition(isOpen, onClose);
  const {
    history,
    totalCount,
    isIncomplete,
    totalPages,
    currentPage,
    isLoading,
    isError,
    retry,
    showCancelModal,
    cancellationError,
    isCancelling,
    subscription,
    confirmCancellation,
    selectSubscriptionForCancellation,
    resumeSubscription,
    payInvoice,
    toggleModal,
    setPage
  } = useBillingHistory(isOpen);

  const handleClose = () => {
    if (isCancelling) return;
    toggleModal(false);
    close();
  };

  const titleId = useId();
  const dialogRef = useDialog<HTMLDivElement>(isOpen && !isClosing, handleClose);

  useEffect(() => {
    if (!isOpen) toggleModal(false);
  }, [isOpen, toggleModal]);

  if (!isVisible) return null;

  return (
    <>
      {/* The Modal Overlay */}
      <div className={`fixed inset-0 z-[1100] w-full flex flex-col sm:justify-center items-center ${isClosing ? 'animate-fade-out-custom' : 'animate-fadeIn'}`}>
        
        {/* Dark Backdrop */}
        <div 
          className="absolute inset-0 bg-black/60 backdrop-blur-xs z-0 cursor-pointer" 
          aria-hidden="true" 
          onClick={handleClose}
        />

        {/* Bottom Sheet Card */}
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className={`w-full sm:max-w-[1000px] mt-auto sm:mt-0 bg-surface rounded-t-3xl sm:rounded-[2rem] px-4 py-5 sm:p-8 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.3)] sm:shadow-card border-t sm:border border-border relative flex flex-col h-auto max-h-[92dvh] overflow-hidden z-10 ${isClosing ? 'animate-slide-down-sheet' : 'animate-slide-up-sheet'}`}>
          {/* Subtle gradient in the form header */}
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
          
          {/* Header Row (Inside Card) */}
          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 relative z-10 shrink-0 px-1 sm:px-0">
            <button 
              type="button"
              onClick={handleClose}
              aria-label={t('common.back')}
              className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-surface shadow-xs border border-border text-textSecondary hover:text-textMain hover:bg-hover transition-all cursor-pointer"
            >
              <FaArrowLeft />
            </button>
            <div className="flex flex-col">
              <div id={titleId} className="text-xl sm:text-2xl font-bold font-sans text-textMain m-0 tracking-tight truncate">
                {t('billing.page_title')}
              </div>
              <p className="text-textSecondary text-sm sm:text-sm mt-0.5 sm:mt-1 hidden sm:block">
                {t('billing.page_subtitle')}
              </p>
            </div>
          </div>

          <div className="relative z-10 flex-1 overflow-y-auto custom-scrollbar px-1 sm:px-2 pb-2">
            <SubscriptionCard
              subscription={subscription}
              onManage={() => navigate(ROUTES.subscription)}
              onCancel={selectSubscriptionForCancellation}
              onResume={resumeSubscription}
              onPay={payInvoice}
              isCancelling={isCancelling}
              error={cancellationError}
            />
            {isLoading ? (
              <div className="py-20 flex justify-center"><Loader /></div>
            ) : isError ? (
              <div role="alert" className="mb-6 p-4 rounded-xl bg-danger/10 text-danger border border-danger/20 font-medium text-center">
                {t('billing.errors.load')}{' '}
                <button type="button" onClick={retry} className="underline cursor-pointer">{t('stats.actions.retry')}</button>
              </div>
            ) : (
              <div className="mt-6">
                {isIncomplete && <p role="status" className="mb-4 text-sm text-warning">{t('billing.incomplete')}</p>}
                <BillingHistorySection
                  history={history}
                  totalCount={totalCount}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {showCancelModal && (
        <div className="fixed inset-0 z-[1200]">
          <CancelModal
            onClose={() => toggleModal(false)}
            onConfirm={confirmCancellation}
            isProcessing={isCancelling}
            error={cancellationError}
          />
        </div>
      )}
    </>
  );
};
