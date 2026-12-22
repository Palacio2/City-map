import { STORAGE_KEYS } from '@/shared/config/constants';

export const readStoredConsent = (): boolean => {
  try { return localStorage.getItem(STORAGE_KEYS.RODO_ACCEPTED) === 'true'; }
  catch { return false; }
};

export const storeConsent = (accepted: boolean) => {
  try {
    if (accepted) localStorage.setItem(STORAGE_KEYS.RODO_ACCEPTED, 'true');
    else localStorage.removeItem(STORAGE_KEYS.RODO_ACCEPTED);
  } catch { /* The database record remains the source of truth. */ }
};
