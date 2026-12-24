import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaCookieBite, FaTimes } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useCookieBanner } from '../hooks/useCookieBanner';

/** Both answers look the same, so that neither is easier to give. */
const CHOICE_CLASS = 'flex-1 h-11 px-5 rounded-xl border border-borderClient bg-body text-textMain font-semibold text-sm hover:border-accent hover:text-accent transition-colors cursor-pointer';

export default function CookieBanner() {
  const { t } = useTranslation('db');
  const { isVisible, acceptCookies, rejectCookies, canClose, closeBanner } = useCookieBanner();

  if (!isVisible) return null;

  return (
    <div className="fixed z-[9999] bottom-0 left-0 w-full sm:bottom-6 sm:left-6 sm:w-[420px] animate-slideUp">
      <div className="relative flex flex-col gap-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5 bg-surface border-t sm:border border-borderClient rounded-t-2xl sm:rounded-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.12)] sm:shadow-modal">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 bg-accent/10 text-accent rounded-xl flex items-center justify-center shrink-0">
            <FaCookieBite className="text-lg" />
          </div>
          <p className={`m-0 text-sm text-textMain leading-relaxed ${canClose ? 'pr-7' : ''}`}>
            {t('cookie.text')}{' '}
            <Link to={ROUTES.privacy} className="text-accent underline decoration-accent/40 hover:text-accent-hover transition-colors">
              {t('cookie.link')}
            </Link>
          </p>
        </div>
        <div className="flex gap-3">
          <button type="button" className={CHOICE_CLASS} onClick={rejectCookies}>{t('cookie.reject')}</button>
          <button type="button" className={CHOICE_CLASS} onClick={acceptCookies}>{t('cookie.accept')}</button>
        </div>
        {canClose && (
          <button
            type="button"
            className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-textSecondary hover:text-textMain hover:bg-hover transition-colors cursor-pointer"
            onClick={closeBanner}
            aria-label={t('cookie.close')}
          >
            <FaTimes />
          </button>
        )}
      </div>
    </div>
  );
}
