import { useTranslation } from 'react-i18next';
import { FaCrown, FaUserMinus, FaUserPlus, FaUserShield } from 'react-icons/fa';
import { isAdminRole, isSuperAdminRole } from '@shared/permissions';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { BADGE_BASE } from '../config/badge';
import type { UserRow } from '../types';

interface UserRoleCellProps {
    row: UserRow;
    onRoleChange: (userId: string, role: string) => void;
}

export default function UserRoleCell({ row, onRoleChange }: UserRoleCellProps) {
    const { t } = useTranslation('db');
    const { currentAdmin } = useAdmin();
    const { isSuperAdmin } = useActionGuard();
    const isSelf = currentAdmin?.id === row.id;

    if (isSuperAdminRole(row.role)) {
        return (
            <span className={`${BADGE_BASE} bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/60`}>
                <FaCrown className="text-[11px] text-amber-500 shrink-0" />
                <span>Super Admin</span>
            </span>
        );
    }

    if (isAdminRole(row.role)) {
        return (
            <div className="flex items-center gap-2 flex-wrap">
                <span className={`${BADGE_BASE} bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/60`}>
                    <FaUserShield className="text-[11px] text-sky-500 shrink-0" />
                    <span>Admin</span>
                </span>
                {!isSelf && isSuperAdmin && (
                    <button
                        type="button"
                        onClick={() => onRoleChange(row.id, 'user')}
                        className={`${BADGE_BASE} bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border-rose-500/60 hover:border-rose-500 cursor-pointer active:scale-95`}
                        title={t('admin_users.tab.revoke_admin')}
                    >
                        <FaUserMinus className="text-[10px] text-rose-600 dark:text-rose-400 shrink-0" />
                        <span>{t('admin_users.table.revoke')}</span>
                    </button>
                )}
            </div>
        );
    }

    // Зелена акцентна кнопка призначення ролі
    return isSuperAdmin ? (
        <button
            type="button"
            onClick={() => onRoleChange(row.id, 'admin')}
            className={`${BADGE_BASE} bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/60 hover:border-emerald-500 cursor-pointer active:scale-95`}
            title={t('admin_users.tab.make_admin')}
        >
            <FaUserPlus className="text-[11px] text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t('admin_users.table.make_admin')}</span>
        </button>
    ) : (
        <span className="text-textMuted/40 font-mono text-xs">-</span>
    );
}
