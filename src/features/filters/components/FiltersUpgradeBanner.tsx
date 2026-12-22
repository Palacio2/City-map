import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';

export default function FiltersUpgradeBanner() {
  const { t } = useTranslation('db');
  const navigate = useNavigate();

  return (
    <div className="mt-2 mx-4 p-5 rounded-2xl bg-surface border border-dashed border-borderAccent text-center shrink-0 shadow-xs">
      <h4 className="text-sm font-bold mb-2 uppercase tracking-tighter font-heading">{t('filter.panel.banner_title')}</h4>
      <p className="text-xs text-textSecondary mb-4 font-body">{t('filter.panel.banner_text')}</p>
      <button
        className="ui-button-primary !py-2.5 !px-4 !text-[0.7rem] w-full"
        onClick={() => navigate(ROUTES.subscription)}
      >
        {t('filter.panel.view_tariffs')}
      </button>
    </div>
  );
}
