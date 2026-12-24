import React, { useMemo, useCallback, useEffect } from 'react';
import { hashKey, useQuery, useQueryClient } from '@tanstack/react-query';
import { EdgeError } from '@/shared/api/edgeClient';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { adminQueryKeys } from '../api/adminQueryKeys';
import { fetchCurrentAdmin, signOutAdmin } from '../api/adminSessionApi';
import { AdminContext } from './AdminContext';

export const AdminProvider = ({ children }: { children: React.ReactNode }) => {
    const queryClient = useQueryClient();

    const { data: currentAdmin, isLoading: loadingAdmin, isLoadingError: adminFailed, refetch } = useQuery({
        queryKey: adminQueryKeys.adminProfile,
        queryFn: () => sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION_ENDED) ? null : fetchCurrentAdmin(),
        staleTime: 5 * 60 * 1000,
    });

    // The server checks the rights of every request; after a refusal the panel reads them again.
    useEffect(() => {
        const onRefusal = (error: unknown) => {
            if (error instanceof EdgeError && error.status === 403) void queryClient.invalidateQueries({ queryKey: adminQueryKeys.adminProfile });
        };
        const stops = [
            queryClient.getQueryCache().subscribe(event => {
                // A refused profile request is not repeated, or it would never stop.
                if (event.type === 'updated' && event.action.type === 'error'
                    && event.query.queryHash !== hashKey(adminQueryKeys.adminProfile)) onRefusal(event.action.error);
            }),
            queryClient.getMutationCache().subscribe(event => {
                if (event.type === 'updated' && event.action.type === 'error') onRefusal(event.action.error);
            }),
        ];
        return () => stops.forEach(stop => stop());
    }, [queryClient]);

    const adminLogout = useCallback(async () => {
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION_ENDED, '1');
        // A profile request already in flight must not bring the admin back after logout.
        await queryClient.cancelQueries({ queryKey: adminQueryKeys.adminProfile });
        queryClient.setQueryData(adminQueryKeys.adminProfile, null);
        await signOutAdmin();
    }, [queryClient]);

    const adminLogin = useCallback(() => {
        sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION_ENDED);
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.adminProfile });
    }, [queryClient]);

    const value = useMemo(() => ({
        currentAdmin,
        loadingAdmin,
        adminFailed,
        reloadAdmin: () => { void refetch(); },
        adminLogout,
        adminLogin,
    }), [currentAdmin, loadingAdmin, adminFailed, refetch, adminLogout, adminLogin]);

    return (
        <AdminContext.Provider value={value}>
            {children}
        </AdminContext.Provider>
    );
};
