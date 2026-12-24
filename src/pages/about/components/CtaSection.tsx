import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import { ROUTES } from '@shared/routes';

interface CtaSectionProps {
  readonly cta: Record<string, string>;
}

export function CtaSection({ cta }: CtaSectionProps) {
  const { t } = useTranslation('db');
  return (
    <section className="reveal relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-surface border border-borderClient p-8 sm:p-12 md:p-16 text-center shadow-card hover:shadow-hover transition-all mt-16 sm:mt-24 group">
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
        <h2 className="ui-heading-1 !text-3xl sm:!text-4xl md:!text-5xl !mb-4">
          {cta.title}
        </h2>
        <p className="ui-text-muted !text-lg sm:!text-xl mb-8 sm:mb-10 max-w-2xl">
          {cta.text}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 w-full sm:w-auto">
          <Link to={ROUTES.home} className="ui-button-primary w-full sm:w-auto !px-8 !py-4 shadow-xs">
            {cta.map_btn} <FaArrowRight className="ml-1" />
          </Link>
          <Link to={ROUTES.subscription} className="w-full sm:w-auto px-8 py-4 rounded-xl border-2 border-borderClient text-textMain hover:border-accent hover:text-accent font-bold transition-all flex items-center justify-center">
            {PAYMENTS_ENABLED ? cta.plans_btn : t('early_access.nav')}
          </Link>
          <Link to={ROUTES.contacts} className="ui-link mt-2 sm:mt-0 sm:ml-2">
            {cta.support_btn}
          </Link>
        </div>
      </div>
    </section>
  );
}
