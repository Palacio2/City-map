import { DEFAULT_TAB, isAdminTab, type AdminTab } from '@shared/permissions';
import { STORAGE_KEYS } from '@/shared/config/constants';

/** The panel opens on the tab that was used last. */
export function readActiveTab(): AdminTab {
    const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_ACTIVE_TAB);
    return isAdminTab(saved) ? saved : DEFAULT_TAB;
}

export const saveActiveTab = (tab: AdminTab) => localStorage.setItem(STORAGE_KEYS.ADMIN_ACTIVE_TAB, tab);
