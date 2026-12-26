import { useTranslation, Trans } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { CONTACT_CAPTCHA_ENABLED } from '@shared/siteConfig';
import { ContactCaptcha } from './ContactCaptcha';
import type { useContactForm } from '../hooks/useContactForm';

interface ContactFormProps {
  readonly contactForm: ReturnType<typeof useContactForm>;
}

export function ContactForm({ contactForm }: ContactFormProps) {
  const { t } = useTranslation('db');
  const {
    form, consent, setConsent, status, canSubmit, captchaAttempt, errorKey,
    website, setWebsite, handleChange, handleSubmit, handleCaptchaToken, handleCaptchaError
  } = contactForm;

  const fields = [
    {
      name: 'name',
      label: t('contacts.form.name.label'),
      type: 'text',
      placeholder: t('contacts.form.name.placeholder'),
      autoComplete: 'name',
      id: 'contact-name'
    },
    {
      name: 'email',
      label: t('contacts.form.email.label'),
      type: 'email',
      placeholder: t('contacts.form.email.placeholder'),
      autoComplete: 'email',
      id: 'contact-email'
    }
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 sm:gap-8 relative z-10">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {fields.map((field) => (
          <div key={field.name} className="flex flex-col gap-3 group">
            <label htmlFor={field.id} className="text-[13px] font-bold text-textMain ml-1 opacity-90">
              {field.label}
            </label>
            <input
              id={field.id}
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              placeholder={field.placeholder}
              className="w-full px-5 py-4 bg-body border-none rounded-2xl text-textMain font-sans text-base transition-all ring-1 ring-borderClient focus:outline-hidden focus:ring-2 focus:ring-accent placeholder-textSecondary/50 hover:ring-textSecondary/40"
              required
              minLength={field.name === 'name' ? 2 : undefined}
              autoComplete={field.autoComplete}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 group">
        <label htmlFor="contact-message" className="text-[13px] font-bold text-textMain ml-1 opacity-90">
          {t('contacts.form.message.label')}
        </label>
        <textarea
          id="contact-message"
          name="message"
          value={form.message}
          onChange={handleChange}
          placeholder={t('contacts.form.message.placeholder')}
          className="w-full px-5 py-4 bg-body border-none rounded-2xl text-textMain font-sans text-base transition-all ring-1 ring-borderClient focus:outline-hidden focus:ring-2 focus:ring-accent placeholder-textSecondary/50 hover:ring-textSecondary/40 resize-y min-h-[160px]"
          required
          minLength={10}
          autoComplete="off"
        />
      </div>

      <div className="flex items-start gap-4 mt-2">
        <input
          type="checkbox"
          id="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-1 w-5 h-5 rounded-md border-borderClient bg-body text-accent focus:ring-accent cursor-pointer shrink-0 transition-colors"
        />
        <label htmlFor="consent" className="text-[14px] text-textSecondary cursor-pointer leading-relaxed">
          <Trans
            i18nKey="contacts.form.consent"
            t={t}
            components={[<Link to={ROUTES.privacy} className="font-bold text-textMain hover:text-accent underline decoration-borderClient hover:decoration-accent transition-all ml-1" key="terms-link" />]}
            defaults="Я приймаю <0>політику конфіденційності</0>."
          />
        </label>
      </div>

      {errorKey && (
        <div role="alert" className="p-4 rounded-2xl bg-danger/10 text-danger border border-danger/20 font-medium text-center animate-popIn text-sm">
          {t(errorKey)}
        </div>
      )}

      {/* Hidden from people and screen readers; automatic form fillers complete it. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"
        value={website} onChange={event => setWebsite(event.target.value)} />

      {CONTACT_CAPTCHA_ENABLED && <ContactCaptcha key={captchaAttempt} onToken={handleCaptchaToken} onError={handleCaptchaError} />}
      <button
        type="submit"
        className={`
          w-full py-4 mt-2 text-onAccent font-bold font-heading text-base rounded-2xl transition-all flex items-center justify-center gap-3 group
          ${!canSubmit
            ? 'bg-textSecondary cursor-not-allowed opacity-70'
            : 'bg-accent shadow-[0_10px_20px_-10px_var(--accent-color)] hover:shadow-[0_15px_30px_-10px_var(--accent-color)] hover:-translate-y-1 active:translate-y-0 cursor-pointer'}
        `}
        disabled={!canSubmit}
      >
        {status === 'loading' ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <span>{t('contacts.buttons.submit')}</span>
            <FaArrowRight className="text-[14px] group-hover:translate-x-1 transition-transform" />
          </>
        )}
      </button>
    </form>
  );
}
