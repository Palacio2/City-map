import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import { ROUTES } from '@shared/routes';

export default function FiltersUpgradeBanner() {
  const { t } = useTranslation('db');
  const navigate = useNavigate();
  // Without payments only visitors without an account are limited, and a free account lifts the limit.
  const copy = PAYMENTS_ENABLED
    ? { title: t('filter.panel.banner_title'), text: t('filter.panel.banner_text'), action: t('filter.panel.view_tariffs'), to: ROUTES.subscription }
    : { title: t('early_access.guest_title'), text: t('early_access.guest_text'), action: t('early_access.guest_action'), to: ROUTES.register };

  return (
    <div className="mt-2 mx-4 p-5 rounded-2xl bg-surface border border-dashed border-borderAccent text-center shrink-0 shadow-xs">
      <h4 className="text-sm font-bold mb-2 uppercase tracking-tighter font-heading">{copy.title}</h4>
      <p className="text-xs text-textSecondary mb-4 font-body">{copy.text}</p>
      <button
        className="ui-button-primary !py-2.5 !px-4 !text-[0.7rem] w-full"
        onClick={() => navigate(copy.to)}
      >
        {copy.action}
      </button>
    </div>
  );
}
