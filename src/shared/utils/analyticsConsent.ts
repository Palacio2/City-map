import { STORAGE_KEYS } from '@/shared/config/constants';

export const ANALYTICS_CONSENT_EVENT = 'analytics-consent-changed';

export const COOKIE_SETTINGS_EVENT = 'cookie-settings-requested';

export function hasAnalyticsConsent() {
  try { return localStorage.getItem(STORAGE_KEYS.COOKIE_CONSENT) === 'true'; }
  catch { return false; }
}

export function setAnalyticsConsent(accepted: boolean) {
  try { localStorage.setItem(STORAGE_KEYS.COOKIE_CONSENT, String(accepted)); }
  catch { /* Unavailable storage keeps analytics disabled. */ }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
}

/** Shows the cookie banner again, so that an earlier choice can be changed. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
}
