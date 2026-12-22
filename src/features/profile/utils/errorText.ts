import type { TFunction } from 'i18next';
import { mapSupabaseError } from '@/shared/utils/errorHandler';

/** Uses the translated text of a known error; raw server messages are replaced by the fallback. */
export const errorTextOr = (error: unknown, t: TFunction, fallback: string): string => {
  const text = mapSupabaseError(error, t);
  return error instanceof Error && text === error.message ? fallback : text;
};
