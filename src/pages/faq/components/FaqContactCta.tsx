import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaEnvelope } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';

export function FaqContactCta() {
  const { t } = useTranslation('db');

  return (
    <div className="mt-4 sm:mt-16 ui-glass-panel p-6 sm:p-14 text-center relative overflow-hidden group rounded-2xl sm:rounded-[2rem]">
      <div className="absolute inset-0 bg-gradient-to-r from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 hidden sm:block" />
      <h3 className="font-heading font-bold mb-4 sm:mb-8 relative z-10 text-textMain text-[1.1rem] sm:text-[2rem]">
        {t('faq.still_have_questions')}
      </h3>
      <Link
        to={ROUTES.contacts}
        className="relative z-10 w-full sm:w-auto inline-flex items-center justify-center gap-2 sm:gap-3 py-3.5 sm:py-4 px-6 sm:px-10 bg-textMain text-surface rounded-xl sm:rounded-2xl font-bold uppercase tracking-widest font-heading transition-all shadow-md hover:bg-accent hover:-translate-y-0.5 hover:shadow-lg text-[11px] sm:text-base whitespace-nowrap"
      >
        <FaEnvelope className="text-sm sm:text-xl" />
        <span>{t('faq.contact_support')}</span>
      </Link>
    </div>
  );
}
