import { useMemo } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { CanDo } from '@/features/admin/core/hooks/useActionGuard';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { ScraperRule } from '../types';

interface ScraperColumnsOptions {
    t: TranslateFn;
    canDo: CanDo;
    onEdit: (row: ScraperRule) => void;
    onDelete: (id: string) => void;
}

export function useScraperColumns({ t, canDo, onEdit, onDelete }: ScraperColumnsOptions) {
    return useMemo<Column<ScraperRule>[]>(() => [
        {
            header: `${t('admin_scraper.table.country')} / ${t('admin_scraper.table.platform')}`,
            render: row => (
                <div className="flex items-center gap-2">
                    <Badge variant="primary">{row.country_code}</Badge>
                    <span className="font-semibold text-textMain capitalize text-sm">{row.platform}</span>
                </div>
            )
        },
        {
            header: t('admin_scraper.table.type'),
            render: row => (
                <Badge variant="purple">
                    {row.type === 'sale' ? t('admin_scraper.type.sale') : t('admin_scraper.type.rent')}
                </Badge>
            )
        },
        {
            header: t('admin_scraper.table.price_limits'),
            render: row => (
                <span className="tabular-nums text-sm text-textMuted whitespace-nowrap">
                    {row.min_price} - {row.max_price}
                </span>
            )
        },
        {
            header: t('admin_scraper.table.status'),
            render: row => row.is_active ? <Badge variant="success">{t('admin_scraper.status.active')}</Badge> : <Badge variant="default">{t('admin_scraper.status.inactive')}</Badge>
        },
        {
            header: '',
            render: row => (
                <div className="flex justify-end gap-1">
                    {canDo('scraper.edit_rule') && (
                        <button onClick={() => onEdit(row)} className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-primary hover:bg-primary-subtle rounded-xl transition-colors" title={t('common.edit')}><FaEdit className="text-sm" /></button>
                    )}
                    {canDo('scraper.delete_rule') && (
                        <button onClick={() => onDelete(row.id)} className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors" title={t('common.delete')}><FaTrash className="text-sm" /></button>
                    )}
                </div>
            )
        }
    ], [t, canDo, onEdit, onDelete]);
}
