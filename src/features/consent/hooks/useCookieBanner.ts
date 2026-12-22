import { useState, useEffect, useCallback } from 'react';
import { COOKIE_SETTINGS_EVENT, setAnalyticsConsent } from '@/shared/utils/analyticsConsent';
import { STORAGE_KEYS } from '@/shared/config/constants';

export const useCookieBanner = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const show = () => setIsVisible(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, show);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, show);
  }, []);

  useEffect(() => {
    let consent: string | null = null;
    try { consent = localStorage.getItem(STORAGE_KEYS.COOKIE_CONSENT); } catch { /* Show the choice when storage is unavailable. */ }
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptCookies = useCallback(() => {
    setAnalyticsConsent(true);
    setIsVisible(false);
  }, []);

  const closeBanner = useCallback(() => {
    setAnalyticsConsent(false);
    setIsVisible(false);
  }, []);

  return { isVisible, acceptCookies, closeBanner };
};
