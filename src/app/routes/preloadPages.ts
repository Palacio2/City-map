/** Pages one press away from the first screen, the likeliest first. */
export const PAGES = {
  districtDetails: () => import('@/features/districtDetails/components/DistrictDetailsModal'),
  about: () => import('@/pages/about/About'),
  contacts: () => import('@/features/contacts/pages/Contacts'),
  earlyAccess: () => import('@/features/earlyAccess/pages/EarlyAccess'),
  faqPage: () => import('@/pages/faq/FaqPage'),
  login: () => import('@/features/auth/pages/Login'),
  register: () => import('@/features/auth/pages/Register'),
};

/** How long the first screen has the connection for itself. */
const START_AFTER_MS = 2500;

let isPreloading = false;
/** A file missing here is no reason to reload the tab under the person's hands. */
export const isLoadingInAdvance = () => isPreloading;

/** Downloads the neighbouring pages in advance, one at a time, so that they open without a wait. */
export function preloadPages(): void {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  if (connection?.saveData || connection?.effectiveType?.includes('2g')) return;

  const start = () => setTimeout(async () => {
    // A lost connection: the page will be asked for again when it is opened.
    isPreloading = true;
    try { for (const load of Object.values(PAGES)) await load(); } catch { /* See above. */ } finally { isPreloading = false; }
  }, START_AFTER_MS);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
