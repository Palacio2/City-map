import { useTranslation } from 'react-i18next';
import { FaGift, FaPowerOff, FaTrash } from 'react-icons/fa';
import type { AdminUser } from '@/features/admin/core/types/admin.types';
import type { SelectedAccount, UserRow } from '../types';

interface UserActionsCellProps {
    row: UserRow;
    currentAdmin: AdminUser | null | undefined;
    canDo: (action: string) => boolean;
    onGift: (user: SelectedAccount) => void;
    onTerminateSessions: (userId: string) => void;
    onDelete: (userId: string, email: string) => void;
}

export default function UserActionsCell({ row, currentAdmin, canDo, onGift, onTerminateSessions, onDelete }: UserActionsCellProps) {
    const { t } = useTranslation('db');
    const isSuper = row.role === 'super_admin';
    const isSelf = currentAdmin?.id === row.id;
    const canManageUser = row.role === 'user' || currentAdmin?.role === 'super_admin';

    return (
        <div className="flex items-center gap-1 justify-end">
            {canDo('users.gift_sub') && canManageUser && (
                <button 
                    type="button"
                    onClick={() => onGift({ id: row.id, email: row.email })} 
                    className="p-2 text-textMuted hover:text-emerald-600 hover:bg-emerald-500/10 rounded-xl transition-colors cursor-pointer"
                    title={t('admin_users.tab.gift_title')}
                >
                    <FaGift className="text-sm" />
                </button>
            )}

            {canDo('users.terminate') && canManageUser && (
                <button
                    type="button"
                    onClick={() => onTerminateSessions(row.id)}
                    className="p-2 text-textMuted hover:text-amber-600 hover:bg-amber-500/10 rounded-xl transition-colors cursor-pointer"
                    title={t('admin_users.tab.terminate_sessions')}
                >
                    <FaPowerOff className="text-sm" />
                </button>
            )}

            {canDo('users.delete') && canManageUser && (
                <button
                    type="button"
                    onClick={() => onDelete(row.id, row.email)}
                    disabled={isSelf || isSuper}
                    className="p-2 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors disabled:opacity-20 cursor-pointer"
                    title={t('admin_users.tab.delete_user')}
                >
                    <FaTrash className="text-sm" />
                </button>
            )}
        </div>
    );
}
