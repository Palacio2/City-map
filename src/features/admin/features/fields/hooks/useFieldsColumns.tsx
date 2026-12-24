import { useMemo } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { FieldGroupItem } from '@/features/admin/core/types/schemas.types';
import type { CanDo } from '@/features/admin/core/hooks/useActionGuard';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { FieldRow } from '../types';

interface FieldsColumnsOptions {
    t: TranslateFn;
    groups: FieldGroupItem[];
    canDo: CanDo;
    onEdit: (row: FieldRow) => void;
    onDelete: (row: FieldRow) => void;
}

export function useFieldsColumns({ t, groups, canDo, onEdit, onDelete }: FieldsColumnsOptions) {
    return useMemo<Column<FieldRow>[]>(() => [
        {
            header: t('admin_fields.table.code'),
            render: row => <span className="font-mono text-primary font-bold text-sm bg-primary-subtle px-2 py-0.5 rounded-md border border-primary/20">{row.field_code}</span>
        },
        {
            header: t('admin_fields.table.label'),
            render: row => <span className="font-semibold text-textMain text-sm flex items-center gap-1.5">{row.icon} {row.admin_label}</span>
        },
        {
            header: t('admin_fields.table.group'),
            render: row => {
                const group = groups.find(g => g.id === row.ui_group);
                return <span className="text-textMuted font-medium text-sm">{t(`groups.${row.ui_group}`, { defaultValue: group?.label_key ?? row.ui_group })}</span>;
            }
        },
        {
            header: t('admin_fields.modal.source_type'),
            render: row => (
                <Badge variant={row.source_type === 'osm' ? 'success' : row.source_type === 'gus' ? 'warning' : 'primary'}>
                    {(row.source_type || 'osm').toUpperCase()}
                </Badge>
            )
        },
        {
            header: '',
            render: row => (
                <div className="flex justify-end gap-1">
                    {canDo('fields.edit') && (
                        <button onClick={() => onEdit(row)} className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-primary hover:bg-primary-subtle rounded-xl transition-colors cursor-pointer" title={t('common.edit')}><FaEdit className="text-sm" /></button>
                    )}
                    {canDo('fields.delete') && (
                        <button onClick={() => onDelete(row)} className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer" title={t('common.delete')}><FaTrash className="text-sm" /></button>
                    )}
                </div>
            )
        }
    ], [t, groups, canDo, onEdit, onDelete]);
}
