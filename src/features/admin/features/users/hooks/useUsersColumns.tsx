import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDay } from '@/features/admin/core/utils/formatDate';
import type { Column } from '@/features/admin/core/ui/DataTable';
import UserAccessCell from '../components/UserAccessCell';
import UserActionsCell from '../components/UserActionsCell';
import UserIdentityCell from '../components/UserIdentityCell';
import UserPlanBadge from '../components/UserPlanBadge';
import UserRoleCell from '../components/UserRoleCell';
import type { UserRow } from '../types';
import { useCopiedId } from './useCopiedId';
import type { useUsersManager } from './useUsersManager';

export function useUsersColumns(logic: ReturnType<typeof useUsersManager>) {
    const { t, i18n } = useTranslation('db');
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
            render: row => <UserRoleCell row={row} onRoleChange={logic.handleRoleChange} />
        },
        {
            header: t('admin_users.tab.col_cities'),
            render: row => (
                <UserAccessCell
                    row={row}
                    onAssignCities={logic.openCityModal}
                    onAssignTabs={logic.openTabsModal}
                />
            )
        },
        {
            header: t('admin_users.tab.col_reg'),
            render: row => (
                <span className="text-textMuted font-mono font-semibold text-xs whitespace-nowrap">
                    {formatDay(row.created_at, i18n.language)}
                </span>
            )
        },
        {
            header: '',
            render: row => (
                <UserActionsCell
                    row={row}
                    onGift={logic.openGiftModal}
                    onTerminateSessions={logic.handleTerminateSessions}
                    onDelete={logic.handleDeleteUser}
                    onCancelDeletion={logic.handleCancelDeletion}
                />
            )
        }
    ], [t, i18n.language, logic, copiedId, copyId]);
}
