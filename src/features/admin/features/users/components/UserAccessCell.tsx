import { useTranslation } from 'react-i18next';
import { FaMapMarkerAlt, FaSlidersH } from 'react-icons/fa';
import { isAdminRole, isSuperAdminRole } from '@shared/permissions';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { BADGE_BASE } from '../config/badge';
import type { UserRow } from '../types';

interface UserAccessCellProps {
    row: UserRow;
    onAssignCities: (row: UserRow) => void;
    onAssignTabs: (row: UserRow) => void;
}

export default function UserAccessCell({ row, onAssignCities, onAssignTabs }: UserAccessCellProps) {
    const { t } = useTranslation('db');
    const { isSuperAdmin } = useActionGuard();

    if (isSuperAdminRole(row.role)) {
        return (
            <span className={`${BADGE_BASE} bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/50`}>
                {t('admin_users.access.everything')}
            </span>
        );
    }

    if (isAdminRole(row.role) && isSuperAdmin) {
        return (
            <div className="flex items-center gap-1.5 flex-wrap">
                <button 
                    type="button"
                    onClick={() => onAssignCities(row)} 
                    className={`${BADGE_BASE} bg-main hover:bg-hover text-textMain border-border hover:border-primary/40 cursor-pointer active:scale-95`}
                >
                    <FaMapMarkerAlt className="text-[10px] text-primary shrink-0" /> 
                    <span>
                        {row.cities && row.cities.length > 0 
                            ? t('admin_users.tab.cities_count', { count: row.cities.length }) 
                            : t('admin_users.tab.assign_cities_btn')}
                    </span>
                </button>
                <button 
                    type="button"
                    onClick={() => onAssignTabs(row)} 
                    className={`${BADGE_BASE} bg-main hover:bg-hover text-textMain border-border hover:border-purple-500/40 cursor-pointer active:scale-95`}
                >
                    <FaSlidersH className="text-[10px] text-purple-500 shrink-0" />
                    <span>{t('admin_users.tab.tabs_btn')}</span>
                </button>
            </div>
        );
    }

    return <span className="text-textMuted/40 font-mono text-xs">—</span>;
}
