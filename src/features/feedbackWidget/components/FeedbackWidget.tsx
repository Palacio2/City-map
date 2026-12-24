import { useTranslation } from 'react-i18next';
import { HiOutlineLightBulb, HiX } from 'react-icons/hi';
import { useDialog } from '@/shared/hooks/useDialog';
import { useScrollingDown } from '@/shared/hooks/useScrollingDown';
import { useFeedbackWidget } from '../hooks/useFeedbackWidget';
import { FeedbackForm } from './FeedbackForm';
import { FeedbackHint } from './FeedbackHint';
import { FeedbackSuccess } from './FeedbackSuccess';

export default function FeedbackWidget() {
  const { t } = useTranslation('db');
  const widget = useFeedbackWidget();
  const isScrollingDown = useScrollingDown();
  const { isAvailable, isOpen, isClosing, showHint, sent, widgetRef, setShowHint, toggleModal } = widget;

  const dialogRef = useDialog<HTMLDivElement>(isAvailable && isOpen && !isClosing, toggleModal, { modal: false });

  if (!isAvailable) return null;

  return (
    <div
      ref={widgetRef}
      // The closed button stays under menus and sheets (z 1050 and up), so it does not cover their buttons.
      className={`fixed ${isOpen || isClosing ? 'z-[9999]' : 'z-[1045]'} bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-[30px] sm:right-[30px] flex flex-col items-end gap-4 pointer-events-none`}
    >
      {showHint && !isOpen && !isClosing && (
        <FeedbackHint onDismiss={() => setShowHint(false)} />
      )}

      {(isOpen || isClosing) && (
        <>
          {/* Mobile Overlay */}
          <div 
            className={`fixed inset-0 bg-black/40 backdrop-blur-xs pointer-events-auto sm:hidden transition-opacity duration-300 ${isClosing ? 'animate-fade-out-custom sm:opacity-0' : 'animate-fadeIn sm:opacity-100'}`}
            onClick={toggleModal}
          />
          <div ref={dialogRef} role="dialog" aria-labelledby="feedback-title" className={`
            pointer-events-auto 
            fixed sm:relative
            bottom-0 sm:bottom-auto
            left-0 sm:left-auto
            right-0 sm:right-auto
            w-full sm:w-[380px]
            bg-surface 
            rounded-t-[2rem] sm:rounded-[2rem] 
            border-t sm:border border-borderClient 
            shadow-[0_-10px_40px_rgba(0,0,0,0.15)] sm:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] 
            origin-bottom transition-all duration-300 ease-out z-50 sm:z-auto
            ${isClosing 
              ? 'animate-slide-down-sheet sm:animate-widget-desktop-exit' 
              : 'animate-slide-up-sheet sm:animate-widget-desktop-enter'
            }
          `}>
            {/* Mobile Drag Handle */}
            <div className="w-12 h-1.5 bg-borderClient rounded-full mx-auto mt-4 sm:hidden" />
          
          <div className="relative p-6 sm:p-8 pb-4">
            <button
              type="button"
              onClick={toggleModal}
              className="absolute top-6 right-6 w-8 h-8 rounded-full bg-body text-textSecondary hover:bg-borderClient hover:text-textMain transition-colors flex items-center justify-center"
              aria-label={t('feedback.actions.close')}
            >
              <HiX className="text-[15px]" />
            </button>
            <h3 id="feedback-title" className="font-heading font-bold text-xl text-textMain pr-8">{t('feedback.modal.title')}</h3>
            <p className="text-[14px] text-textSecondary mt-2 leading-relaxed">{t('feedback.modal.subtitle')}</p>
          </div>

          {sent ? (
            <FeedbackSuccess />
          ) : (
            <FeedbackForm widget={widget} />
          )}
        </div>
        </>
      )}

      {!isOpen && !isClosing && (
        <button
          type="button"
          className={`w-12 h-12 sm:w-14 sm:h-14 focus-visible:translate-y-0 ${isScrollingDown ? 'max-sm:translate-y-24' : ''} rounded-full flex items-center justify-center text-2xl transition-all duration-300 shadow-xl border border-borderClient shrink-0 bg-textMain text-surface hover:-translate-y-1 hover:scale-105 hover:bg-accent hover:shadow-[0_10px_20px_-10px_var(--accent-color)] pointer-events-auto active:scale-90`}
          onClick={toggleModal}
          aria-label={t('feedback.actions.open')}
        >
          <HiOutlineLightBulb />
        </button>
      )}
    </div>
  );
}
