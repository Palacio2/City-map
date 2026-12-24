import { STORAGE_KEYS } from '@/shared/config/constants';

const RETRY_AFTER_MS = 60_000;

/**
 * After a release the files of the previous build are gone, so an open tab cannot load the next page.
 * One reload brings the new build; a second failure within a minute is a real error and is shown.
 */
export function reloadOutdatedTab(event: Event, now = Date.now(), reload = () => window.location.reload()) {
  try {
    if (now - Number(window.sessionStorage.getItem(STORAGE_KEYS.RELOADED_AT)) < RETRY_AFTER_MS) return;
    window.sessionStorage.setItem(STORAGE_KEYS.RELOADED_AT, String(now));
  } catch {
    return; // Without the mark a reload could repeat forever.
  }
  event.preventDefault();
  reload();
}
