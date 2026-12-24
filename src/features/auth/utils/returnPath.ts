import type { Location } from 'react-router-dom';
import { STORAGE_KEYS } from '@/shared/config/constants';

const KEEP_MS = 24 * 60 * 60 * 1000;

/** Where the visitor was going when the sign-in page stopped them. */
export function returnPathFrom(state: unknown): string {
  const from = (state as { from?: Partial<Location> } | null)?.from;
  return safePath(from?.pathname ? `${from.pathname}${from.search ?? ''}` : null);
}

/** Only pages of this site: "//host" would leave it, and a sign-in page would loop. */
function safePath(path: string | null): string {
  return path && /^\/(?!\/)/.test(path) && !/^\/(login|register|auth)(\/|$)/.test(path) ? path : '/';
}

/** Google and the confirmation letter lead away from the page, the letter even into another tab. */
export function rememberReturnPath(path: string) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.RETURN_PATH, JSON.stringify({ path, until: Date.now() + KEEP_MS }));
  } catch { /* The home page is used instead. */ }
}

export function takeReturnPath(): string {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.RETURN_PATH) ?? 'null') as { path: string; until: number } | null;
    window.localStorage.removeItem(STORAGE_KEYS.RETURN_PATH);
    return safePath(saved && saved.until > Date.now() ? saved.path : null);
  } catch {
    return '/';
  }
}
