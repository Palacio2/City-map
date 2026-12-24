import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaCookieBite, FaTimes } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useCookieBanner } from '../hooks/useCookieBanner';

/** Both answers look the same, so that neither is easier to give. */
const CHOICE_CLASS = 'flex-1 md:flex-none bg-textMain text-surface font-heading font-bold text-sm md:text-xs px-6 py-3.5 md:py-3 rounded-xl md:rounded-full hover:bg-accent hover:text-onAccent transition-colors shadow-xs cursor-pointer';

export default function CookieBanner() {
  const { t } = useTranslation('db');
  const { isVisible, acceptCookies, rejectCookies, canClose, closeBanner } = useCookieBanner();

  if (!isVisible) return null;

  return (
    <div className="fixed z-[9999] bottom-0 left-0 w-full md:bottom-8 md:left-1/2 md:-translate-x-1/2 md:w-[min(900px,calc(100%-40px))] animate-slideUp">
      <div className="ui-glass-panel flex flex-col md:flex-row gap-5 md:gap-6 items-stretch md:items-center justify-between p-6 md:px-8 border-x-0 border-b-0 border-t md:border border-borderClient md:border-accent/30 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:shadow-2xl rounded-t-2xl rounded-b-none md:rounded-full bg-surface/95">
        <div className="flex items-start md:items-center gap-4 flex-1">
          <div className="w-11 h-11 bg-accent/15 rounded-full flex items-center justify-center border border-accent/20 shrink-0 mt-1 md:mt-0">
            <FaCookieBite className="text-accent text-xl" />
          </div>
          <div className="text-[0.95rem] text-textMain leading-relaxed font-medium">
            {t('cookie.text')}{' '}
            <Link to={ROUTES.privacy} className="text-accent underline decoration-accent/40 hover:text-accent-hover transition-colors whitespace-nowrap">
              {t('cookie.link')}
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto mt-2 md:mt-0">
          <button type="button" className={CHOICE_CLASS} onClick={rejectCookies}>{t('cookie.reject')}</button>
          <button type="button" className={CHOICE_CLASS} onClick={acceptCookies}>{t('cookie.accept')}</button>
          {canClose && (
            <button
              type="button"
              className="p-2 text-textSecondary hover:text-textMain transition-colors flex items-center justify-center bg-transparent border-none cursor-pointer"
              onClick={closeBanner}
              aria-label={t('cookie.close')}
            >
              <FaTimes className="text-xl" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
