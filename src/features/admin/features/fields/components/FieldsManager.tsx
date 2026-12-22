import { FaPlus, FaDatabase } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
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
        <div className="flex flex-col gap-6 w-full pb-4 flex-1 h-full">
            <div className="bg-surface p-5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-primary-subtle text-primary rounded-xl border border-primary/20 flex items-center justify-center text-base shadow-2xs">
                        <FaDatabase />
                    </div>
                    <div>
                        <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">{t('admin_fields.tab.title')}</h2>
                        <p className="m-0 text-textMuted text-xs mt-0.5 font-medium">{t('admin_fields.tab.subtitle')} ({logic.fields.length})</p>
                    </div>
                </div>
                {canDo('fields.add') && (
                    <Button variant="primary" size="sm" onClick={logic.handleAddNew}>
                        <FaPlus className="text-xs" /> {t('admin_fields.btn.add')}
                    </Button>
                )}
            </div>
            
            <div className="bg-surface rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs overflow-hidden">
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
