import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import { PAID_PLANS } from '@shared/planRules';
import { ROUTES } from '@shared/routes';
import { useEarlyAccessForm } from '../hooks/useEarlyAccessForm';

const FIELD = 'w-full px-5 py-4 bg-body rounded-2xl text-textMain text-base ring-1 ring-borderClient focus:outline-hidden focus:ring-2 focus:ring-accent';

export function EarlyAccessForm() {
  const { t } = useTranslation('db');
  const form = useEarlyAccessForm();

  if (form.isSuccess) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 text-center py-6">
        <FaCheckCircle className="text-success text-4xl" />
        <h2 className="ui-heading-2 !mb-0">{t('early_access.success_title')}</h2>
        <p className="ui-text-body !mb-0">{t('early_access.success_text')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit} className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="ui-heading-2 !mb-2">{t('early_access.form_title')}</h2>
        <p className="ui-text-body !mb-0">{t('early_access.form_text')}</p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="early-email" className="text-sm font-bold text-textMain">{t('early_access.email')}</label>
        <input id="early-email" type="email" required maxLength={254} autoComplete="email" className={FIELD}
          value={form.email} onChange={event => form.setEmail(event.target.value)} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-bold text-textMain mb-2">{t('early_access.plan')}</legend>
        <div className="flex flex-wrap gap-3">
          {PAID_PLANS.map(plan => (
            <label key={plan} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-borderClient text-textMain cursor-pointer has-checked:border-accent has-checked:bg-accent/10">
              <input type="radio" name="early-plan" checked={form.plan === plan} onChange={() => form.setPlan(plan)} />
              {t(`subscription.plans.${plan}.name`)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="early-note" className="text-sm font-bold text-textMain">{t('early_access.note')}</label>
        <textarea id="early-note" maxLength={1000} rows={4} className={FIELD}
          value={form.note} onChange={event => form.setNote(event.target.value)} />
      </div>

      {/* Hidden from people and screen readers; automatic form fillers complete it. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"
        value={form.website} onChange={event => form.setWebsite(event.target.value)} />

      <div className="flex items-start gap-3">
        <input id="early-consent" type="checkbox" required className="mt-1 w-5 h-5 shrink-0"
          checked={form.consent} onChange={event => form.setConsent(event.target.checked)} />
        <label htmlFor="early-consent" className="text-sm text-textSecondary leading-relaxed">
          {t('early_access.consent')}{' '}
          <Link to={ROUTES.privacy} className="ui-link">{t('early_access.privacy_link')}</Link>
        </label>
      </div>

      {form.isError && <p role="alert" className="text-danger text-center m-0">{t('early_access.error')}</p>}

      <button type="submit" disabled={!form.consent || form.isPending} className="ui-button-primary w-full !py-4 disabled:opacity-60">
        {t(form.isPending ? 'common.loading' : 'early_access.submit')}
      </button>
    </form>
  );
}
