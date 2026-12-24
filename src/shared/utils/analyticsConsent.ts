import { STORAGE_KEYS } from '@/shared/config/constants';

export const ANALYTICS_CONSENT_EVENT = 'analytics-consent-changed';

export const COOKIE_SETTINGS_EVENT = 'cookie-settings-requested';

export function hasAnalyticsConsent() {
  try { return localStorage.getItem(STORAGE_KEYS.COOKIE_CONSENT) === 'true'; }
  catch { return false; }
}

/** False also when the storage is unavailable: then the choice is asked again. */
export function hasAnalyticsChoice() {
  try { return localStorage.getItem(STORAGE_KEYS.COOKIE_CONSENT) !== null; }
  catch { return false; }
}

/** Google Analytics sets its cookies on the widest domain it can. */
function deleteAnalyticsCookies() {
  const labels = window.location.hostname.split('.');
  for (const [name] of document.cookie.split('; ').map(cookie => cookie.split('='))) {
    if (!name.startsWith('_ga')) continue;
    document.cookie = `${name}=; max-age=0; path=/`;
    labels.forEach((_, index) => { document.cookie = `${name}=; max-age=0; path=/; domain=${labels.slice(index).join('.')}`; });
  }
}

export function setAnalyticsConsent(accepted: boolean) {
  if (!accepted) deleteAnalyticsCookies();
  try { localStorage.setItem(STORAGE_KEYS.COOKIE_CONSENT, String(accepted)); }
  catch { /* Unavailable storage keeps analytics disabled. */ }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
}

/** Shows the cookie banner again, so that an earlier choice can be changed. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
}
