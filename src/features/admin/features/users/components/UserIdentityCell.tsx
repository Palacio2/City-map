import { useTranslation } from 'react-i18next';
import { FaCheck, FaCopy } from 'react-icons/fa';
import type { UserRow } from '../types';

interface UserIdentityCellProps {
    row: UserRow;
    copiedId: string | null;
    onCopyId: (id: string) => void;
}

export default function UserIdentityCell({ row, copiedId, onCopyId }: UserIdentityCellProps) {
    const { t } = useTranslation('db');
    const initials = (row.email || 'U').substring(0, 2).toUpperCase();

    return (
        <div className="flex items-center gap-3 min-w-[210px]">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-2xs">
                {initials}
            </div>
            <div className="flex flex-col min-w-0">
                <span className="font-bold text-textMain text-xs sm:text-sm truncate" title={row.email}>
                    {row.email}
                </span>
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onCopyId(row.id); }}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono text-textMuted hover:text-primary transition-colors text-left group/id mt-0.5 cursor-pointer"
                    title={t('admin_users.table.copy_id')}
                >
                    <span>{row.id.substring(0, 8)}...</span>
                    {copiedId === row.id ? (
                        <FaCheck className="text-emerald-500 text-[9px]" />
                    ) : (
                        <FaCopy className="text-[9px] opacity-0 group-hover/id:opacity-100 transition-opacity" />
                    )}
                </button>
            </div>
        </div>
    );
}
