import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/shared/api/supabaseClient';
import { adminLogsApi } from '@/features/admin/features/logs/api/adminLogsApi';
import type { AuditLogItem } from '@/features/admin/core/types/ui.types';

export const useAuditLogs = () => {
    const [selectedDate, setSelectedDate] = useState<string>('');

    const { data: logs = [], isLoading: loadingLogs, refetch: refetchLogs } = useQuery<AuditLogItem[]>({
        queryKey: ['auditLogs', selectedDate],
        queryFn: async () => {
            return await adminLogsApi.getAuditLogs(100, selectedDate);
        },
    });

    const { data: adminUsers = [], isLoading: loadingUsers } = useQuery({
        queryKey: ['adminUsersList'],
        queryFn: async () => {
            const { data, error } = await supabase.functions.invoke('admin-users-list');
            if (error) throw error;
            return data.users || [];
        }
    });

    const adminMap = useMemo(() => {
        const map: Record<string, string> = {};
        logs.forEach((log: AuditLogItem) => {
            if (log.admin_id) {
                const user = adminUsers.find((u: { id: string; email: string }) => u.id === log.admin_id);
                map[log.admin_id] = user ? user.email : `${log.admin_id.substring(0, 8)}...`;
            }
        });
        return map;
    }, [logs, adminUsers]);

    return { logs, loading: loadingLogs || loadingUsers, adminMap, fetchLogs: refetchLogs, selectedDate, setSelectedDate };
};