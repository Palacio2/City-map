const SESSION_ONLY_KEY = 'city-map:session-only';

/** "Remember me" switched off keeps the sign-in in this tab only, until it is closed. */
export function setRememberSession(remember: boolean) {
  try {
    if (remember) window.sessionStorage.removeItem(SESSION_ONLY_KEY);
    else window.sessionStorage.setItem(SESSION_ONLY_KEY, 'true');
  } catch { /* Without storage the session lives in memory anyway. */ }
}

/** Storage for the Supabase session. */
export const authStorage = {
  getItem: (key: string) => window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key),
  setItem: (key: string, value: string) => {
    const sessionOnly = window.sessionStorage.getItem(SESSION_ONLY_KEY) === 'true';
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
