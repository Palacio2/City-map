import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useModals } from '@/features/admin/core/context/useModals';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { adminUsersAPI } from '../api/adminUsersAPI';
import type { UserRow } from '../types';

interface ManageUserRequest {
    action: string;
    targetUserId: string;
    payload?: Record<string, unknown>;
}

/** Audited changes to one account, and the confirmations for the ones made straight from the table. */
export function useUserManagement(t: TranslateFn) {
    const { showConfirm, showAlert } = useModals();
    const queryClient = useQueryClient();
    const [processingId, setProcessingId] = useState<string | null>(null);

    const mutation = useAdminMutation({
        mutationFn: ({ action, targetUserId, payload }: ManageUserRequest) => adminUsersAPI.updateUser(targetUserId, action, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.users });
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.adminProfile });
        },
        onSettled: () => setProcessingId(null)
    });

    const manageUser = (request: ManageUserRequest, onSuccess?: () => void) => {
        setProcessingId(request.targetUserId);
        mutation.mutate(request, { onSuccess });
    };

    const handleRoleChange = ({ id, email, allowed_tabs = [], cities = [] }: UserRow, newRole: string) => {
        showConfirm(
            t('admin_users.confirm.role_title'),
            // An account that has been an administrator before gets its former rights back.
            newRole === 'user'
                ? t('admin_users.confirm.role_revoke_desc', { email })
                : t('admin_users.confirm.role_desc', { email, tabs: allowed_tabs.length || 1, cities: cities.length }),
            () => manageUser({ action: 'update_role', targetUserId: id, payload: { role: newRole } }),
            { confirmText: t('admin_users.confirm.change_role_btn'), confirmVariant: 'primary' }
        );
    };

    const handleDeleteUser = (userId: string, userEmail: string) => {
        showConfirm(
            t('admin_users.confirm.delete_title'),
            t('admin_users.confirm.delete_desc', { email: userEmail }),
            () => manageUser({ action: 'delete_user', targetUserId: userId }),
            { confirmText: t('admin_users.confirm.delete_btn'), confirmVariant: 'danger' }
        );
    };

    const handleCancelDeletion = (userId: string) => {
        showConfirm(
            t('admin_users.confirm.cancel_deletion_title'),
            t('admin_users.confirm.cancel_deletion_desc'),
            () => manageUser({ action: 'cancel_deletion', targetUserId: userId }),
            { confirmText: t('admin_users.confirm.cancel_deletion_btn'), confirmVariant: 'primary' }
        );
    };

    const handleTerminateSessions = (userId: string) => {
        showConfirm(
            t('admin_users.confirm.terminate_title'),
            t('admin_users.confirm.terminate_desc'),
            () => manageUser(
                { action: 'terminate_sessions', targetUserId: userId },
                () => showAlert(t('common.success'), t('admin_users.confirm.terminate_success'), 'success')
            ),
            { confirmText: t('admin_users.confirm.terminate_btn'), confirmVariant: 'danger' }
        );
    };

    return { processingId, manageUser, handleRoleChange, handleDeleteUser, handleCancelDeletion, handleTerminateSessions };
}
