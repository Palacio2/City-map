import { STORAGE_KEYS } from '@/shared/config/constants';

/** "Remember me" switched off keeps the sign-in in this tab only, until it is closed. */
export function setRememberSession(remember: boolean) {
  try {
    if (remember) window.sessionStorage.removeItem(STORAGE_KEYS.SESSION_ONLY);
    else window.sessionStorage.setItem(STORAGE_KEYS.SESSION_ONLY, 'true');
  } catch { /* Without storage the session lives in memory anyway. */ }
}

/** Storage for the Supabase session. */
export const authStorage = {
  getItem: (key: string) => window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key),
  setItem: (key: string, value: string) => {
    const sessionOnly = window.sessionStorage.getItem(STORAGE_KEYS.SESSION_ONLY) === 'true';
    const [target, other] = sessionOnly
      ? [window.sessionStorage, window.localStorage]
      : [window.localStorage, window.sessionStorage];
    target.setItem(key, value);
    other.removeItem(key);
  },
  removeItem: (key: string) => {
    window.sessionStorage.removeItem(key);
    window.localStorage.removeItem(key);
  },
};

/** True until a sign-out, even when the token has expired and there is no connection to renew it. */
export function hasStoredSession(): boolean {
  try {
    return [window.localStorage, window.sessionStorage].some(storage =>
      Object.keys(storage).some(key => /^sb-.+-auth-token$/.test(key)));
  } catch { return false; }
}

/** The server ended the session: the next sign-in form of this tab says so once. */
export function markSessionExpired() {
  try { window.sessionStorage.setItem(STORAGE_KEYS.SESSION_EXPIRED, 'true'); } catch { /* The form opens without the note. */ }
}

export function takeSessionExpired(): boolean {
  try {
    const expired = window.sessionStorage.getItem(STORAGE_KEYS.SESSION_EXPIRED) !== null;
    window.sessionStorage.removeItem(STORAGE_KEYS.SESSION_EXPIRED);
    return expired;
  } catch { return false; }
}
