import type { Location } from 'react-router-dom';
import { STORAGE_KEYS } from '@/shared/config/constants';


/** Where the visitor was going when the sign-in page stopped them. */
export function returnPathFrom(state: unknown): string {
  const from = (state as { from?: Partial<Location> } | null)?.from;
  return safePath(from?.pathname ? `${from.pathname}${from.search ?? ''}` : null);
}

/** Only pages of this site: "//host" would leave it, and a sign-in page would loop. */
function safePath(path: string | null): string {
  return path && /^\/(?!\/)/.test(path) && !/^\/(login|register|auth)(\/|$)/.test(path) ? path : '/';
}

/** Signing in through a provider leaves the site, so the page is kept for this tab. */
export function rememberReturnPath(path: string) {
  try { window.sessionStorage.setItem(STORAGE_KEYS.RETURN_PATH, path); } catch { /* The home page is used instead. */ }
}

export function takeReturnPath(): string {
  try {
    const path = window.sessionStorage.getItem(STORAGE_KEYS.RETURN_PATH);
    window.sessionStorage.removeItem(STORAGE_KEYS.RETURN_PATH);
    return safePath(path);
  } catch {
    return '/';
  }
}
