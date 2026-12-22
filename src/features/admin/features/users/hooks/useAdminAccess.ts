import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { validPermissions, type Permission } from '@shared/permissions';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { adminUsersAPI } from '../api/adminUsersAPI';
import type { SelectedAccount, UserRow } from '../types';
import type { useUserManagement } from './useUserManagement';

const toggle = <T extends string>(key: T) => (selected: T[]) =>
    selected.includes(key) ? selected.filter(item => item !== key) : [...selected, key];

/** The two forms that set which cities and tabs an administrator can use. */
export function useAdminAccess(manageUser: ReturnType<typeof useUserManagement>['manageUser']) {
    const { isSuperAdmin } = useActionGuard();
    const [cityModalOpen, setCityModalOpen] = useState(false);
    const [tabsModalOpen, setTabsModalOpen] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<SelectedAccount | null>(null);
    const [adminCities, setAdminCities] = useState<string[]>([]);
    const [adminTabs, setAdminTabs] = useState<Permission[]>([]);

    const { data: availableCities = [], isLoadingError: citiesFailed } = useQuery({
        queryKey: ['availableCities'],
        queryFn: adminUsersAPI.getAvailableCities,
        enabled: isSuperAdmin
    });

    const openCityModal = (admin: UserRow) => {
        setSelectedAdmin(admin);
        setAdminCities(admin.cities || []);
        setCityModalOpen(true);
    };

    const openTabsModal = (admin: UserRow) => {
        setSelectedAdmin(admin);
        setAdminTabs(validPermissions(admin.allowed_tabs));
        setTabsModalOpen(true);
    };

    const saveCityAssignments = () => {
        if (!selectedAdmin) return;
        manageUser(
            { action: 'update_cities', targetUserId: selectedAdmin.id, payload: { cities: adminCities } },
            () => setCityModalOpen(false)
        );
    };

    const saveTabAssignments = () => {
        if (!selectedAdmin) return;
        manageUser(
            { action: 'update_tabs', targetUserId: selectedAdmin.id, payload: { tabs: validPermissions(adminTabs) } },
            () => setTabsModalOpen(false)
        );
    };

    return {
        selectedAdmin,
        cityModalOpen, setCityModalOpen, openCityModal, availableCities, citiesFailed,
        adminCities, setAdminCities, toggleCitySelection: (cityId: string) => setAdminCities(toggle(cityId)), saveCityAssignments,
        tabsModalOpen, setTabsModalOpen, openTabsModal,
        adminTabs, toggleTabSelection: (tabKey: Permission) => setAdminTabs(toggle(tabKey)), saveTabAssignments
    };
}
