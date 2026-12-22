import { useTranslation } from 'react-i18next';

export function FeedbackSuccess() {
  const { t } = useTranslation('db');

  return (
    <div className="p-8 pb-12 text-center flex flex-col items-center gap-4">
      <div className="text-6xl animate-bounce mt-4">✨</div>
      <h4 className="font-bold text-success text-xl">{t('feedback.modal.success_title')}</h4>
      <p className="text-[15px] text-textSecondary px-4">{t('feedback.modal.success_desc')}</p>
    </div>
  );
}
