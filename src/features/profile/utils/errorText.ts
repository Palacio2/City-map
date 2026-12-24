import type { TFunction } from 'i18next';
import { mapSupabaseError } from '@/shared/utils/errorHandler';

/** Uses the translated text of a known error; raw server messages are replaced by the fallback. */
export const errorTextOr = (error: unknown, t: TFunction, fallback: string): string => {
  // The server names its billing refusals with translation keys.
  if (error instanceof Error && error.message.startsWith('payment.errors.')) return t(error.message);
  const text = mapSupabaseError(error, t);
  return error instanceof Error && text === error.message ? fallback : text;
};
