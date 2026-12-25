import { useMemo } from 'react';
import { FaEdit, FaExclamationTriangle, FaTrash } from 'react-icons/fa';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { CanDo } from '@/features/admin/core/hooks/useActionGuard';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { TranslationData } from '../types';
import { isKeyUsedInCode } from '../utils/translationAudit';

interface TranslationsColumnsOptions {
    t: TranslateFn;
    canDo: CanDo;
    onEdit: (row: TranslationData) => void;
    onDelete: (key: string) => void;
}

export function useTranslationsColumns({ t, canDo, onEdit, onDelete }: TranslationsColumnsOptions) {
    return useMemo<Column<TranslationData>[]>(() => [
        {
            header: t('admin_translations.table.key'),
            render: row => {
                const isUnused = !isKeyUsedInCode(row.translation_key);
                return (
                    <span className={`font-mono text-sm font-bold break-all px-2 py-0.5 rounded-md border inline-flex items-center gap-1.5 ${
                        isUnused ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-main text-textMain border-border/80'
                    }`}>
                        {row.translation_key}
                        {isUnused && <FaExclamationTriangle size={10} title={t('admin_translations.audit.not_found_tooltip')} />}
                    </span>
                );
            }
        },
        { header: '🇺🇦 UK', render: row => <span className="text-sm font-medium text-textMain truncate max-w-[150px] 2xl:max-w-[260px] block">{row.uk}</span> },
        { header: '🇵🇱 PL', render: row => <span className="text-sm font-medium text-textMuted truncate max-w-[150px] 2xl:max-w-[260px] block">{row.pl}</span> },
        { header: '🇬🇧 EN', render: row => <span className="text-sm font-medium text-textMuted truncate max-w-[150px] 2xl:max-w-[260px] block">{row.en}</span> },
        {
            header: '',
            render: row => (
                <div className="flex justify-end gap-1">
                    {canDo('translations.edit') && (
                        <button onClick={() => onEdit(row)} className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-primary hover:bg-primary-subtle rounded-xl transition-colors" title={t('common.edit')}><FaEdit className="text-sm" /></button>
                    )}
                    {canDo('translations.delete') && (
                        <button onClick={() => onDelete(row.translation_key)} className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors" title={t('common.delete')}><FaTrash className="text-sm" /></button>
                    )}
                </div>
            )
        }
    ], [t, canDo, onEdit, onDelete]);
}
