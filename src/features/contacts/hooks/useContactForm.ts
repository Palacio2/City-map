import { useCallback, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { isTooManyRequests } from '@/shared/api/edgeClient';
import { contactsAPI } from '../api/contactsAPI';
import type { ContactFormState, ContactFormStatus } from '../types';

const EMPTY_FORM: ContactFormState = { name: '', email: '', message: '' };

export const useContactForm = () => {
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<ContactFormStatus>('idle');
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

  const canSubmit = consent && Boolean(captchaToken) && status !== 'loading';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus('loading');
    try {
      await contactsAPI.submitMessage({
        ...form,
        consent_accepted: true,
        captcha_token: captchaToken,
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
    // Without a token the button stays disabled, so a failed check must be visible too.
    errorKey: status === 'limited' ? 'common.too_many_requests'
      : status === 'error' || captchaFailed ? 'contacts.errors.generic' : null,
    handleChange, handleSubmit, handleCaptchaToken, handleCaptchaError,
    startNewMessage: () => setStatus('idle')
  };
};
