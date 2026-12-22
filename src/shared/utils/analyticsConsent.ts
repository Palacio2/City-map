export const ANALYTICS_CONSENT_KEY = 'cookie_consent';
export const ANALYTICS_CONSENT_EVENT = 'analytics-consent-changed';

export const COOKIE_SETTINGS_EVENT = 'cookie-settings-requested';

export function hasAnalyticsConsent() {
  try { return localStorage.getItem(ANALYTICS_CONSENT_KEY) === 'true'; }
  catch { return false; }
}

export function setAnalyticsConsent(accepted: boolean) {
  try { localStorage.setItem(ANALYTICS_CONSENT_KEY, String(accepted)); }
  catch { /* Unavailable storage keeps analytics disabled. */ }
  window.dispatchEvent(new Event(ANALYTICS_CONSENT_EVENT));
}

/** Shows the cookie banner again, so that an earlier choice can be changed. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
}
