import { FaPlus, FaDatabase } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { Button } from '@/features/admin/core/ui/Button';
import { Loader } from '@/features/admin/core/ui/Loader';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useFieldsColumns } from '../hooks/useFieldsColumns';
import { useFieldsManager } from '../hooks/useFieldsManager';
import type { FieldRow } from '../types';
import FieldFormModal from './FieldFormModal';

// Стала функція, щоб не зламати React.memo в DataTable
const getRowClassName = (row: FieldRow) => !row.is_active ? 'opacity-50 bg-main' : '';

export default function FieldsManager() {
    const logic = useFieldsManager();
    const { canDo } = useActionGuard();
    const { t } = logic;
    const columns = useFieldsColumns({ t, groups: logic.groups, canDo, onEdit: logic.handleEdit, onDelete: logic.handleDelete });

    return (
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaDatabase}
                title={t('admin_fields.tab.title')}
                subtitle={t('admin_fields.tab.subtitle')}
                count={logic.fields.length}
                actions={canDo('fields.add') && (
                    <Button variant="primary" onClick={logic.handleAddNew}>
                        <FaPlus className="text-xs" /> {t('admin_fields.btn.add')}
                    </Button>
                )}
            />

            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
                {logic.isLoading && logic.fields.length === 0 ? (
                    <div className="py-16 flex flex-col items-center gap-2 text-textMuted text-xs font-bold">
                        <Loader variant="pulse" size="lg" />
                        <div>{t('common.loading')}</div>
                    </div>
                ) : logic.isLoadError ? (
                    <div role="alert" className="py-16 flex flex-col items-center gap-2 text-textMuted text-xs font-bold">
                        <div>{t('common.error')}</div>
                        <Button variant="cancel" size="sm" onClick={logic.reload}>{t('common.refresh')}</Button>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={logic.fields}
                        emptyMessage={t('admin_fields.table.empty')}
                        rowClassName={getRowClassName}
                    />
                )}
            </div>

            <FieldFormModal logic={logic} />
        </div>
    );
}
