import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminUser } from '@/features/admin/core/types/admin.types';
import type { Column } from '@/features/admin/core/ui/DataTable';
import UserAccessCell from '../components/UserAccessCell';
import UserActionsCell from '../components/UserActionsCell';
import UserIdentityCell from '../components/UserIdentityCell';
import UserPlanBadge from '../components/UserPlanBadge';
import UserRoleCell from '../components/UserRoleCell';
import type { UserRow } from '../types';
import { useCopiedId } from './useCopiedId';
import type { useUsersManager } from './useUsersManager';

interface UsersColumnsOptions {
    logic: ReturnType<typeof useUsersManager>;
    currentAdmin: AdminUser | null | undefined;
    canDo: (action: string) => boolean;
}

export function useUsersColumns({ logic, currentAdmin, canDo }: UsersColumnsOptions) {
    const { t } = useTranslation('db');
    const { copiedId, copyId } = useCopiedId();

    return useMemo<Column<UserRow>[]>(() => [
        {
            header: t('admin_users.tab.col_user'),
            render: row => <UserIdentityCell row={row} copiedId={copiedId} onCopyId={copyId} />
        },
        {
            header: t('admin_users.tab.col_plan'),
            render: row => <UserPlanBadge plan={row.plan} />
        },
        {
            header: t('admin_users.tab.col_role'),
            render: row => <UserRoleCell row={row} currentAdmin={currentAdmin} onRoleChange={logic.handleRoleChange} />
        },
        {
            header: t('admin_users.tab.col_cities'),
            render: row => (
                <UserAccessCell
                    row={row}
                    isSuperAdmin={currentAdmin?.role === 'super_admin'}
                    canAssignCities={canDo('users.assign_cities')}
                    onAssignCities={logic.openCityModal}
                    onAssignTabs={logic.openTabsModal}
                />
            )
        },
        {
            header: t('admin_users.tab.col_reg'),
            render: row => (
                <span className="text-textMuted font-mono font-semibold text-xs whitespace-nowrap">
                    {new Date(row.created_at).toLocaleDateString('uk-UA')}
                </span>
            )
        },
        {
            header: '',
            render: row => (
                <UserActionsCell
                    row={row}
                    currentAdmin={currentAdmin}
                    canDo={canDo}
                    onGift={logic.openGiftModal}
                    onTerminateSessions={logic.handleTerminateSessions}
                    onDelete={logic.handleDeleteUser}
                />
            )
        }
    ], [t, logic, canDo, currentAdmin, copiedId, copyId]);
}
