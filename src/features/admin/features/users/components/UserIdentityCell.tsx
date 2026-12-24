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
        <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center tabular-nums font-bold text-sm shrink-0 shadow-2xs">
                {initials}
            </div>
            <div className="flex flex-col min-w-0">
                <span className="font-bold text-textMain text-sm truncate max-w-[210px] 2xl:max-w-none" title={row.email}>
                    {row.email}
                </span>
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onCopyId(row.id); }}
                    className="inline-flex items-center gap-1.5 text-sm tabular-nums text-textMuted hover:text-primary transition-colors text-left group/id mt-0.5 cursor-pointer"
                    title={t('admin_users.table.copy_id')}
                >
                    <span>{row.id.substring(0, 8)}...</span>
                    {copiedId === row.id ? (
                        <FaCheck className="text-emerald-500 text-sm" />
                    ) : (
                        <FaCopy className="text-sm [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/id:opacity-100 transition-opacity" />
                    )}
                </button>
            </div>
        </div>
    );
}
