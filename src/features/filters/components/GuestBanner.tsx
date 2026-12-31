import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';

/** Only visitors without an account are limited, and a free account lifts the limit. */
export default function GuestBanner() {
  const { t } = useTranslation('db');
  const navigate = useNavigate();

  return (
    <div className="mt-2 mx-4 p-5 rounded-2xl bg-surface border border-dashed border-borderAccent text-center shrink-0 shadow-xs">
      <h4 className="text-sm font-bold mb-2 font-heading">{t('early_access.guest_title')}</h4>
      <p className="text-xs text-textSecondary mb-4 font-body">{t('early_access.guest_text')}</p>
      <button
        className="ui-button-primary !py-2.5 !px-4 !text-[0.7rem] w-full"
        onClick={() => navigate(ROUTES.register)}
      >
        {t('early_access.guest_action')}
      </button>
    </div>
  );
}
