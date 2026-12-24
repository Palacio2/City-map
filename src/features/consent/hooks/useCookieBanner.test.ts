import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { hasAnalyticsConsent, openCookieSettings, setAnalyticsConsent } from '@/shared/utils/analyticsConsent';
import { useCookieBanner } from './useCookieBanner';

beforeEach(() => window.localStorage.clear());

it('lets a visitor withdraw an earlier consent', () => {
  setAnalyticsConsent(true);
  const { result } = renderHook(() => useCookieBanner());
  expect(result.current.isVisible).toBe(false);
  act(openCookieSettings);
  expect(result.current.isVisible).toBe(true);
  act(() => result.current.closeBanner());
  expect(hasAnalyticsConsent()).toBe(true);
  document.cookie = '_ga_TEST=1; path=/';
  act(() => result.current.rejectCookies());
  expect(hasAnalyticsConsent()).toBe(false);
  expect(document.cookie).not.toContain('_ga');
});
