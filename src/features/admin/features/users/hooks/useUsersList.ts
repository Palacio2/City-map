import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { adminUsersAPI } from '../api/adminUsersAPI';
import type { UserRow } from '../types';
import { countUsers, filterUsers } from '../utils/userFilters';

const NO_USERS: UserRow[] = [];

/** Loads the accounts; the search and the active tab live in the address bar. */
export function useUsersList() {
    const [searchParams, setSearchParams] = useSearchParams();
    const searchTerm = searchParams.get('q') || '';
    const filterTab = searchParams.get('tab') || 'all';

    const setParam = (name: string, value: string) => {
        setSearchParams(prev => {
            if (value) prev.set(name, value);
            else prev.delete(name);
            return prev;
        }, { replace: true });
    };

    const { data: users = NO_USERS, isLoading, isLoadingError, error, refetch } = useQuery({
        queryKey: adminQueryKeys.users,
        queryFn: adminUsersAPI.getUsers
    });

    return {
        loading: isLoading,
        error: isLoadingError ? error.message : null,
        fetchUsers: () => void refetch(),
        searchTerm,
        setSearchTerm: (term: string) => setParam('q', term),
        filterTab,
        setFilterTab: (tab: string) => setParam('tab', tab === 'all' ? '' : tab),
        userCounts: useMemo(() => countUsers(users), [users]),
        processedUsers: useMemo(() => filterUsers(users, searchTerm, filterTab), [users, searchTerm, filterTab])
    };
}
