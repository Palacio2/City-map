import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { adminUsersAPI } from '@/features/admin/features/users/api/adminUsersAPI';
import { adminLogsApi } from '../../api/adminLogsApi';

export const useAuditLogs = () => {
    const { canDo } = useActionGuard();
    const [selectedDate, setSelectedDate] = useState<string>('');

    const { data: logs = [], isLoading: loadingLogs, isLoadingError: isError, refetch: refetchLogs } = useQuery({
        queryKey: adminQueryKeys.auditLogs(selectedDate),
        queryFn: () => adminLogsApi.getAuditLogs(100, selectedDate),
    });

    // Only names for the table: an admin without access to users still sees shortened ids.
    const { data: adminUsers = [], isLoading: loadingUsers } = useQuery({
        queryKey: adminQueryKeys.users,
        queryFn: adminUsersAPI.getUsers,
        enabled: canDo('users'),
    });

    const adminMap = useMemo(() => {
        const map: Record<string, string> = {};
        logs.forEach(log => {
            if (log.admin_id) {
                const user = adminUsers.find(u => u.id === log.admin_id);
                map[log.admin_id] = user?.email || `${log.admin_id.substring(0, 8)}...`;
            }
        });
        return map;
    }, [logs, adminUsers]);

    return { logs, loading: loadingLogs || loadingUsers, isError, adminMap, fetchLogs: refetchLogs, selectedDate, setSelectedDate };
};
