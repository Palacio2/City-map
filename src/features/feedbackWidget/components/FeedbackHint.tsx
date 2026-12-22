import { useTranslation } from 'react-i18next';
import { HiOutlineGift, HiX } from 'react-icons/hi';

export function FeedbackHint({ onDismiss }: { readonly onDismiss: () => void }) {
  const { t } = useTranslation('db');

  return (
    <div className="pointer-events-auto bg-surface rounded-2xl p-4 flex items-start gap-4 max-w-[320px] animate-slideUp relative pr-12 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.15)] border border-borderClient">
      <HiOutlineGift className="text-3xl text-accent shrink-0 animate-pulse" />
      <div className="flex flex-col gap-1 text-[13px] text-textSecondary">
        <strong className="text-textMain font-heading text-[15px]">{t('feedback.hint.title')}</strong>
        <span className="leading-relaxed">{t('feedback.hint.subtitle')}</span>
      </div>
      <button
        type="button"
        className="absolute top-4 right-4 text-textSecondary hover:text-textMain transition-colors bg-body w-6 h-6 rounded-full flex items-center justify-center"
        onClick={onDismiss}
        aria-label={t('feedback.actions.close')}
      >
        <HiX size={14} />
      </button>
    </div>
  );
}
