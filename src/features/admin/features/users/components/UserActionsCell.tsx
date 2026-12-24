import { useTranslation } from 'react-i18next';
import { FaGift, FaPowerOff, FaTrash, FaUndo } from 'react-icons/fa';
import { canManageAccount, isSuperAdminRole } from '@shared/permissions';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import type { SelectedAccount, UserRow } from '../types';

interface UserActionsCellProps {
    row: UserRow;
    onGift: (user: SelectedAccount) => void;
    onTerminateSessions: (userId: string) => void;
    onDelete: (userId: string, email: string) => void;
    onCancelDeletion: (userId: string) => void;
}

export default function UserActionsCell({ row, onGift, onTerminateSessions, onDelete, onCancelDeletion }: UserActionsCellProps) {
    const { t } = useTranslation('db');
    const { currentAdmin } = useAdmin();
    const { canDo } = useActionGuard();
    const isSelf = currentAdmin?.id === row.id;
    const canManageUser = canManageAccount(currentAdmin?.role, row.role);

    return (
        <div className="flex items-center gap-1 justify-end">
            {canDo('users.gift_sub') && canManageUser && (
                <button 
                    type="button"
                    onClick={() => onGift({ id: row.id, email: row.email, gift: row.gift })} 
                    className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-emerald-600 hover:bg-emerald-500/10 rounded-xl transition-colors cursor-pointer"
                    title={t('admin_users.tab.gift_title')}
                >
                    <FaGift className="text-sm" />
                </button>
            )}

            {canDo('users.terminate') && canManageUser && (
                <button
                    type="button"
                    onClick={() => onTerminateSessions(row.id)}
                    className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-amber-600 hover:bg-amber-500/10 rounded-xl transition-colors cursor-pointer"
                    title={t('admin_users.tab.terminate_sessions')}
                >
                    <FaPowerOff className="text-sm" />
                </button>
            )}

            {canDo('users.delete') && canManageUser && row.deletion_pending && (
                <button
                    type="button"
                    onClick={() => onCancelDeletion(row.id)}
                    className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-amber-600 hover:bg-amber-500/10 rounded-xl transition-colors cursor-pointer"
                    title={t('admin_users.tab.cancel_deletion')}
                >
                    <FaUndo className="text-sm" />
                </button>
            )}

            {canDo('users.delete') && canManageUser && (
                <button
                    type="button"
                    onClick={() => onDelete(row.id, row.email)}
                    disabled={isSelf || isSuperAdminRole(row.role)}
                    className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors disabled:opacity-20 cursor-pointer"
                    title={t('admin_users.tab.delete_user')}
                >
                    <FaTrash className="text-sm" />
                </button>
            )}
        </div>
    );
}
