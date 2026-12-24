import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaCheck, FaGift } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { EMAIL_SIGNUP_ENABLED } from '@shared/siteConfig';
import SeoMeta from '@/shared/seo/SeoMeta';
import { useAuth } from '@/features/auth/context/useAuth';
import { EarlyAccessForm } from '../components/EarlyAccessForm';

const OPEN_FEATURES = ['unlimited_districts', 'full_filter_access', 'full_district_info', 'compare_4_districts', 'roi_calculator', 'pdf_download', 'save_favorites', 'personal_stats'];

/** Takes the place of the plans page while payments are switched off in shared/siteConfig.ts. */
export default function EarlyAccess() {
  const { t } = useTranslation('db');
  const { isAuthenticated } = useAuth();

  return (
    <div className="text-textMain py-4 sm:py-12 sm:px-6 flex flex-col items-center gap-10">
      <SeoMeta title={t('early_access.seo_title')} description={t('early_access.subtitle')} />

      <div className="text-center max-w-3xl animate-slide-up-fade">
        <h1 className="ui-heading-1 mb-4">{t('early_access.title')}</h1>
        <p className="ui-text-muted">{t('early_access.subtitle')}</p>
      </div>

      <section className="ui-glass-panel w-full max-w-2xl p-6 sm:p-10 animate-slide-up-fade [animation-delay:100ms]">
        <h2 className="ui-heading-2 flex items-center justify-center gap-3"><FaGift className="text-accent" /> {t('early_access.included')}</h2>
        <ul className="grid sm:grid-cols-2 gap-4 list-none p-0 m-0">
          {OPEN_FEATURES.map(feature => (
            <li key={feature} className="flex items-start gap-3">
              <FaCheck className="text-success mt-1 shrink-0" />
              <span>{t(`subscription.features.${feature}`)}</span>
            </li>
          ))}
        </ul>
        {!isAuthenticated && (
          <Link to={ROUTES.register} className="ui-button-primary w-full mt-8 !py-4">{t('early_access.guest_action')}</Link>
        )}
      </section>

      {EMAIL_SIGNUP_ENABLED && (
        <section className="ui-glass-panel w-full max-w-2xl p-6 sm:p-10 animate-slide-up-fade [animation-delay:200ms]"><EarlyAccessForm /></section>
      )}
    </div>
  );
}
