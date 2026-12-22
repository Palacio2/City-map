import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminUsersAPI } from '../api/adminUsersAPI';
import type { SelectedAccount, UserRow } from '../types';
import { withoutOrphanActions } from '../utils/adminPermissions';
import type { useUserManagement } from './useUserManagement';

const toggle = (key: string) => (selected: string[]) =>
    selected.includes(key) ? selected.filter(item => item !== key) : [...selected, key];

/** The two forms that set which cities and tabs an administrator can use. */
export function useAdminAccess(manageUser: ReturnType<typeof useUserManagement>['manageUser']) {
    const [cityModalOpen, setCityModalOpen] = useState(false);
    const [tabsModalOpen, setTabsModalOpen] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<SelectedAccount | null>(null);
    const [adminCities, setAdminCities] = useState<string[]>([]);
    const [adminTabs, setAdminTabs] = useState<string[]>([]);

    const { data: availableCities = [], isLoadingError: citiesFailed } = useQuery({
        queryKey: ['availableCities'],
        queryFn: adminUsersAPI.getAvailableCities
    });

    const openCityModal = (admin: UserRow) => {
        setSelectedAdmin(admin);
        setAdminCities(admin.cities || []);
        setCityModalOpen(true);
    };

    const openTabsModal = (admin: UserRow) => {
        setSelectedAdmin(admin);
        setAdminTabs(admin.allowed_tabs || ['dashboard']);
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
            { action: 'update_tabs', targetUserId: selectedAdmin.id, payload: { tabs: withoutOrphanActions(adminTabs) } },
            () => setTabsModalOpen(false)
        );
    };

    return {
        selectedAdmin,
        cityModalOpen, setCityModalOpen, openCityModal, availableCities, citiesFailed,
        adminCities, setAdminCities, toggleCitySelection: (cityId: string) => setAdminCities(toggle(cityId)), saveCityAssignments,
        tabsModalOpen, setTabsModalOpen, openTabsModal,
        adminTabs, toggleTabSelection: (tabKey: string) => setAdminTabs(toggle(tabKey)), saveTabAssignments
    };
}
