import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import { ANALYTICS_CONSENT_EVENT, hasAnalyticsConsent } from '@/shared/utils/analyticsConsent';

type AnalyticsWindow = Window & {
  dataLayer?: ArrayLike<unknown>[];
  gtag?: (...args: unknown[]) => void;
} & Record<`ga-disable-${string}`, boolean>;
// gtag.js executes a queued command only when it is an Arguments object; a plain array is ignored.
// The rest parameter exists for callers' types.
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params -- required by the gtag.js queue protocol, see above
  (window as unknown as AnalyticsWindow).dataLayer!.push(arguments);
}
const configuredIds = new Set<string>();

const PUBLIC_PAGES: string[] = [ROUTES.home, ROUTES.map, ROUTES.city, ROUTES.about, ROUTES.faq, ROUTES.terms, ROUTES.privacy, ROUTES.contacts, ROUTES.subscription];
export const useGoogleAnalytics = (measurementId: string | undefined) => {
  const { pathname } = useLocation();
  const [consent, setConsent] = useState(hasAnalyticsConsent);
  useEffect(() => {
    const sync = () => setConsent(hasAnalyticsConsent());
    window.addEventListener('storage', sync);
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync);
    };
  }, []);
  useEffect(() => {
    if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId) || measurementId.includes('XXXX')) return;
    const analytics = window as unknown as AnalyticsWindow;
    const page = pathname.startsWith(`${ROUTES.map}/`) ? ROUTES.map : pathname.startsWith(`${ROUTES.city}/`) ? ROUTES.city : pathname;
    const publicPage = PUBLIC_PAGES.includes(page);
    analytics[`ga-disable-${measurementId}`] = !consent || !publicPage;
    if (!consent || !publicPage) return;
    if (!configuredIds.has(measurementId)) {
      analytics.dataLayer ??= [];
      analytics.gtag ??= gtag;
      analytics.gtag('js', new Date());
      analytics.gtag('config', measurementId, { send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false, page_location: `${window.location.origin}${page}`,
        page_referrer: '', page_title: page });
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.appendChild(script);
      configuredIds.add(measurementId);
    }
    // Exclude secrets, personalized titles and account/admin routes; generalize map paths.
    analytics.gtag?.('event', 'page_view', {
      page_path: page, page_location: `${window.location.origin}${page}`,
      page_referrer: '', page_title: page,
    });
  }, [consent, measurementId, pathname]);
};
