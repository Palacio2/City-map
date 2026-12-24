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
            render: row => <span className="font-mono text-primary font-bold text-[11px] bg-primary-subtle px-2 py-0.5 rounded-md border border-primary/20">{row.field_code}</span>
        },
        {
            header: t('admin_fields.table.label'),
            render: row => <span className="font-semibold text-textMain text-xs flex items-center gap-1.5">{row.icon} {row.admin_label}</span>
        },
        {
            header: t('admin_fields.table.group'),
            render: row => {
                const group = groups.find(g => g.id === row.ui_group);
                return <span className="text-textMuted font-medium text-xs">{t(`groups.${row.ui_group}`, { defaultValue: group?.label_key ?? row.ui_group })}</span>;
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
                        <button onClick={() => onEdit(row)} className="p-1.5 text-textMuted hover:text-primary hover:bg-primary-subtle rounded-lg transition-colors cursor-pointer" title={t('common.edit')}><FaEdit className="text-xs" /></button>
                    )}
                    {canDo('fields.delete') && (
                        <button onClick={() => onDelete(row)} className="p-1.5 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer" title={t('common.delete')}><FaTrash className="text-xs" /></button>
                    )}
                </div>
            )
        }
    ], [t, groups, canDo, onEdit, onDelete]);
}
