import React, { useMemo, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminQueryKeys } from '../api/adminQueryKeys';
import { fetchCurrentAdmin, signOutAdmin } from '../api/adminSessionApi';
import { AdminContext } from './AdminContext';

const ADMIN_SESSION_KEY = 'admin_session_ended';

export const AdminProvider = ({ children }: { children: React.ReactNode }) => {
    const queryClient = useQueryClient();

    const { data: currentAdmin, isLoading: loadingAdmin } = useQuery({
        queryKey: adminQueryKeys.adminProfile,
        queryFn: () => sessionStorage.getItem(ADMIN_SESSION_KEY) ? null : fetchCurrentAdmin(),
        staleTime: 5 * 60 * 1000,
    });

    const adminLogout = useCallback(async () => {
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        // A profile request already in flight must not bring the admin back after logout.
        await queryClient.cancelQueries({ queryKey: adminQueryKeys.adminProfile });
        queryClient.setQueryData(adminQueryKeys.adminProfile, null);
        await signOutAdmin();
    }, [queryClient]);

    const adminLogin = useCallback(() => {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.adminProfile });
    }, [queryClient]);

    const value = useMemo(() => ({
        currentAdmin,
        loadingAdmin,
        adminLogout,
        adminLogin,
    }), [currentAdmin, loadingAdmin, adminLogout, adminLogin]);

    return (
        <AdminContext.Provider value={value}>
            {children}
        </AdminContext.Provider>
    );
};
