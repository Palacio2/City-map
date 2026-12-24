import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { useAuthCallback } from '../hooks/useAuthCallback';

export default function AuthCallback() {
  const { t } = useTranslation('db');
  const { hasFailed } = useAuthCallback();

  if (hasFailed) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100dvh-var(--header-height)-5rem)] bg-body p-5">
        <div role="alert" className="flex flex-col items-center gap-5 text-center max-w-md">
          <p className="text-textMain font-bold text-lg m-0">{t('auth.callback.link_failed')}</p>
          <Link to={ROUTES.login} className="ui-button-primary">{t('auth.callback.back_to_login')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100dvh-var(--header-height)-5rem)] bg-body p-5">
      <div className="flex flex-col items-center gap-5">
        <div className="w-12 h-12 border-[4px] border-accent/20 border-t-accent rounded-full animate-spin" />
        <p className="text-textMain font-heading font-bold text-lg animate-pulse m-0">
          {t('auth.callback.loading')}
        </p>
      </div>
    </div>
  );
}
