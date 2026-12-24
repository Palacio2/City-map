import { useState, useEffect, useCallback } from 'react';
import { COOKIE_SETTINGS_EVENT, hasAnalyticsChoice, setAnalyticsConsent } from '@/shared/utils/analyticsConsent';

export const useCookieBanner = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const show = () => setIsVisible(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, show);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, show);
  }, []);

  useEffect(() => {
    if (!hasAnalyticsChoice()) {
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptCookies = useCallback(() => {
    setAnalyticsConsent(true);
    setIsVisible(false);
  }, []);

  const rejectCookies = useCallback(() => {
    setAnalyticsConsent(false);
    setIsVisible(false);
  }, []);

  /** Only for a choice that was made earlier: closing keeps it. */
  const closeBanner = useCallback(() => setIsVisible(false), []);

  return { isVisible, acceptCookies, rejectCookies, canClose: hasAnalyticsChoice(), closeBanner };
};
