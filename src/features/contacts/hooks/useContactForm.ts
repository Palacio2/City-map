import { useCallback, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { CONTACT_CAPTCHA_ENABLED } from '@shared/siteConfig';
import { isTooManyRequests } from '@/shared/api/edgeClient';
import { contactsAPI } from '../api/contactsAPI';
import type { ContactFormState, ContactFormStatus } from '../types';

const EMPTY_FORM: ContactFormState = { name: '', email: '', message: '' };

export const useContactForm = () => {
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<ContactFormStatus>('idle');
  const [website, setWebsite] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaFailed, setCaptchaFailed] = useState(false);
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  const handleCaptchaToken = useCallback((token: string) => {
    setCaptchaToken(token);
    if (token) setCaptchaFailed(false);
  }, []);
  const handleCaptchaError = useCallback(() => setCaptchaFailed(true), []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const canSubmit = consent && (!CONTACT_CAPTCHA_ENABLED || Boolean(captchaToken)) && status !== 'loading';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus('loading');
    try {
      await contactsAPI.submitMessage({
        ...form,
        consent_accepted: true,
        website,
        ...(CONTACT_CAPTCHA_ENABLED && { captcha_token: captchaToken }),
      });
      setStatus('success');
      setForm(EMPTY_FORM);
      setConsent(false);
    } catch (error) {
      setStatus(isTooManyRequests(error) ? 'limited' : 'error');
    } finally {
      // Tokens are single-use, so every attempt needs a fresh widget.
      setCaptchaToken('');
      setCaptchaAttempt(value => value + 1);
    }
  };

  return {
    form, consent, setConsent, status, canSubmit, captchaAttempt,
    website, setWebsite,
    // Without a token the button stays disabled. The reason is shown once the form is ready, not on an untouched page.
    errorKey: status === 'limited' ? 'common.too_many_requests'
      : status === 'error' ? 'contacts.errors.generic'
        : captchaFailed && consent ? 'contacts.errors.check_failed' : null,
    handleChange, handleSubmit, handleCaptchaToken, handleCaptchaError,
    startNewMessage: () => setStatus('idle')
  };
};
