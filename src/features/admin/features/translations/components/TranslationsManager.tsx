import { FaLanguage, FaPlus, FaCheckCircle, FaRocket } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import { Button } from '@/features/admin/core/ui/Button';
import { Loader } from '@/features/admin/core/ui/Loader';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useDeploy } from '../hooks/useDeploy';
import { useTranslationsColumns } from '../hooks/useTranslationsColumns';
import { useTranslationsList } from '../hooks/useTranslationsList';
import { useTranslationsManager } from '../hooks/useTranslationsManager';
import TablePagination from '@/features/admin/core/ui/TablePagination';
import TranslationFormModal from './TranslationFormModal';
import TranslationsAuditModal from './TranslationsAuditModal';

export default function TranslationsManager() {
    const logic = useTranslationsManager();
    const { canDo, isSuperAdmin } = useActionGuard();
    const { t } = logic;
    const { isDeploying, deploy } = useDeploy(t);
    const list = useTranslationsList(logic.translations);
    const columns = useTranslationsColumns({ t, canDo, onEdit: logic.handleEdit, onDelete: logic.handleDelete });
    const emptyMessage = logic.isLoadError ? t('admin_translations.load_error')
        : logic.isLoading ? t('common.loading') : t('admin_translations.table.empty');

    return (
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaLanguage}
                title={t('admin_translations.tab.title')}
                subtitle={t('admin_translations.tab.count_info', { count: list.filteredCount })}
                actions={
                    <>
                        {isSuperAdmin && (
                            <Button
                                variant="primary"
                                                                onClick={deploy}
                                disabled={isDeploying}
                                className={isDeploying ? 'opacity-70' : ''}
                            >
                                {isDeploying ? (
                                    <Loader variant="spinner" size="sm" colorClass="text-white" />
                                ) : (
                                    <FaRocket className="text-xs" />
                                )}
                                {t('admin_dashboard.deploy.btn', 'Опублікувати зміни')}
                            </Button>
                        )}
                        {canDo('translations.audit') && (
                            <Button variant="cancel" onClick={logic.runAudit}>
                                <FaCheckCircle className="text-xs" /> {t('admin_translations.btn.audit')}
                            </Button>
                        )}
                        {canDo('translations.add') && (
                            <Button variant="primary" onClick={logic.handleAddNew}>
                                <FaPlus className="text-xs" /> {t('admin_translations.btn.add')}
                            </Button>
                        )}
                    </>
                }
            >
                <SearchInput
                    value={list.searchQuery}
                    onChange={(e) => list.search(e.target.value)}
                    placeholder={t('admin_translations.search_placeholder', 'Пошук перекладів (ключ, або текст)...')}
                />
            </PageHeader>

            {/* Table */}
            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
                <DataTable
                    columns={columns}
                    data={list.pageItems}
                    emptyMessage={emptyMessage}
                />

                <TablePagination page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} t={t} />
            </div>

            <TranslationFormModal logic={logic} />
            <TranslationsAuditModal logic={logic} canDelete={canDo('translations.delete')} />
        </div>
    );
}
