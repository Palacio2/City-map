import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useModals } from '@/features/admin/core/context/useModals';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { adminUsersAPI } from '../api/adminUsersAPI';
import type { EarlyAccessRow } from '../types/signups.types';
import { downloadCsv, signupsCsv } from '../utils/signupsCsv';

const SIGNUPS_KEY = ['earlyAccessSignups'];

export function useEarlyAccessList(enabled: boolean, t: TranslateFn) {
    const { showConfirm } = useModals();
    const queryClient = useQueryClient();
    const { data, isLoading, isError, refetch } = useQuery({ queryKey: SIGNUPS_KEY, queryFn: adminUsersAPI.getSignups, enabled });
    const rows = data ?? [];

    const remove = useAdminMutation({
        mutationFn: (id: string) => adminUsersAPI.deleteSignup(id),
        onSuccess: () => { void queryClient.invalidateQueries({ queryKey: SIGNUPS_KEY }); }
    });

    return {
        rows, isLoading, isError,
        isDeleting: remove.isPending,
        retry: () => void refetch(),
        exportCsv: () => downloadCsv(`kvartal-emails-${new Date().toISOString().slice(0, 10)}.csv`, signupsCsv(rows)),
        deleteRow: (row: EarlyAccessRow) => showConfirm(
            t('admin_users.signups.delete_title'),
            t('admin_users.signups.delete_confirm', { email: row.email }),
            () => { remove.mutate(row.id); },
            { confirmText: t('admin_users.promo_modal.delete_btn'), confirmVariant: 'danger' }
        )
    };
}
