import { STORAGE_PREFIXES } from '@/shared/config/constants';

const keyOf = (name: string) => `${STORAGE_PREFIXES.SAVED_ANSWER}${name}`;

/**
 * Keeps the last answer of a public list, so that the next visit shows it at once while the new one is loading.
 * Only for data that is the same for everybody: nothing here is cleared on sign-out.
 */
export const rememberAnswer = <T>(name: string, load: () => Promise<T>) => async (): Promise<T> => {
  const answer = await load();
  try { localStorage.setItem(keyOf(name), JSON.stringify(answer)); } catch { /* The next visit simply waits for the server. */ }
  return answer;
};

/** `isValid` protects from an answer saved by an earlier version of the site. */
export function savedAnswer<T>(name: string, isValid: (value: unknown) => value is T): T | undefined {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(keyOf(name)) ?? 'null');
    return isValid(value) ? value : undefined;
  } catch { return undefined; }
}
