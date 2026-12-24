import type { TFunction } from 'i18next';

/** Translated text of a known error. A message that is not recognised is replaced by the fallback, never shown raw. */
export const mapSupabaseError = (error: unknown, t: TFunction, fallback: string = t('profile.errors.unknown_error')): string => {
  if (!(error instanceof Error)) return fallback;
  // The server names its billing refusals with translation keys.
  if (error.message.startsWith('payment.errors.')) return t(error.message);

  const msg = error.message.toLowerCase();
  if ((error as { code?: unknown }).code === 'weak_password' || msg.includes('known to be weak')) return t('profile.errors.password_pwned');
  if (msg.includes('jwt')) return t('profile.errors.auth_error');
  if (msg.includes('fetch') || msg.includes('network')) return t('profile.errors.network_error');
  if (msg.includes('already registered') || msg.includes('already been registered')) return t('profile.errors.email_taken');
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('429')) return t('profile.errors.too_many_requests');
  if (msg.includes('invalid') && msg.includes('email')) return t('profile.errors.email_invalid_format');
  if (msg.includes('different from the old password') || msg.includes('same as the old password')) {
    return t('profile.errors.password_same_as_old');
  }
  return fallback;
};
