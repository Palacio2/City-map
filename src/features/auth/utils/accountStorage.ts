import { STORAGE_KEYS, STORAGE_PREFIXES } from '@/shared/config/constants';

const PRIVATE_KEYS = new Set<string>([
  'tracked_districts_data', 'tracked_districts_page', // written by an older version of the site
  STORAGE_KEYS.AI_PREFS, STORAGE_KEYS.COMPARISON_DISTRICTS, STORAGE_KEYS.RODO_ACCEPTED,
  STORAGE_KEYS.SELECTED_LOCATION, STORAGE_KEYS.RECENT_LOCATIONS, STORAGE_KEYS.EXPORT_SETTINGS,
  STORAGE_KEYS.ADMIN_SESSION_ENDED, STORAGE_KEYS.ADMIN_ACTIVE_TAB,
  STORAGE_KEYS.PARSER_FILE, STORAGE_KEYS.PARSER_COUNTRY, STORAGE_KEYS.PARSER_CITY,
  STORAGE_KEYS.PARSER_REGION, STORAGE_KEYS.PARSER_SELECTED_DISTRICTS,
]);

// Never clear Supabase session tokens, consent to cookies or unrelated site settings.
export function prepareAccountStorage(userId: string | null) {
  const owner = userId ?? 'guest';
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[name];
      if (storage.getItem(STORAGE_KEYS.ACCOUNT_OWNER) === owner) continue;
      const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
      for (const key of keys) {
        if (key && (PRIVATE_KEYS.has(key) || key.startsWith(STORAGE_PREFIXES.DISTRICT_DRAFT))) {
          storage.removeItem(key);
        }
      }
      storage.setItem(STORAGE_KEYS.ACCOUNT_OWNER, owner);
    } catch {
      // Storage may be unavailable; in-memory account isolation must still work.
    }
  }
}
