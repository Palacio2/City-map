import { useState, useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { adminUsersAPI } from '@/features/admin/features/users/api/adminUsersAPI';
import { adminLogsApi, AUDIT_PAGE_SIZE, type AuditLogPosition } from '../../api/adminLogsApi';

export const useAuditLogs = () => {
    const { canDo } = useActionGuard();
    const [selectedDate, setSelectedDate] = useState<string>('');

    const { data, isLoading, isLoadingError: isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
        queryKey: adminQueryKeys.auditLogs(selectedDate),
        queryFn: ({ pageParam }) => adminLogsApi.getAuditLogs({ date: selectedDate, before: pageParam }),
        initialPageParam: undefined as AuditLogPosition | undefined,
        getNextPageParam: page => {
            const last = page.at(-1);
            return page.length === AUDIT_PAGE_SIZE && last ? { created_at: last.created_at, id: last.id } : undefined;
        },
    });
    const logs = useMemo(() => data?.pages.flat() ?? [], [data]);

    // Only names for the table: it does not wait for them, and an admin without access to users sees shortened ids.
    const { data: adminUsers = [] } = useQuery({
        queryKey: adminQueryKeys.users,
        queryFn: adminUsersAPI.getUsers,
        enabled: canDo('users'),
    });
    const emails = useMemo(() => new Map(adminUsers.map(user => [user.id, user.email])), [adminUsers]);
    const adminName = (id: string) => emails.get(id) || `${id.slice(0, 8)}...`;

    return {
        logs, loading: isLoading, isError, adminName, fetchLogs: refetch, selectedDate, setSelectedDate,
        hasMore: hasNextPage, loadMore: fetchNextPage, loadingMore: isFetchingNextPage,
    };
};
