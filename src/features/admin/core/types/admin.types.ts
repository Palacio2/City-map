import type { AdminTab, Permission, UserRole } from '@shared/permissions';

export interface AdminUser {
    id: string;
    email: string;
    role: UserRole;
    cities: string[];
    allowed_tabs: Permission[];
}

export interface AdminContextType {
    currentAdmin: AdminUser | null | undefined;
    loadingAdmin: boolean;
    adminFailed: boolean;
    reloadAdmin: () => void;
    adminLogout: () => void | Promise<void>;
    adminLogin: () => void;
}

export interface AdminSidebarProps {
    activeTab: AdminTab;
    setActiveTab: (tab: AdminTab) => void;
    onLogout?: () => void;
    isMobileOpen?: boolean;
    setIsMobileOpen?: (open: boolean) => void;
}
