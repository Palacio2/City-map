import { FaLanguage, FaPlus, FaCheckCircle, FaSearch, FaRocket } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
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
        <div className="flex flex-col gap-6 w-full pb-4 flex-1 h-full">
            {/* Header & Controls */}
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-xs flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-emerald-500/10 text-emerald-600 rounded-xl border border-emerald-500/20 flex items-center justify-center text-base shadow-2xs">
                            <FaLanguage />
                        </div>
                        <div>
                            <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">{t('admin_translations.tab.title')}</h2>
                            <p className="m-0 text-textMuted text-xs mt-0.5 font-medium">{t('admin_translations.tab.count_info', { count: list.filteredCount })}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {isSuperAdmin && (
                            <Button
                                variant="primary"
                                size="sm"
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
                            <Button variant="cancel" size="sm" onClick={logic.runAudit}>
                                <FaCheckCircle className="text-xs" /> {t('admin_translations.btn.audit')}
                            </Button>
                        )}
                        {canDo('translations.add') && (
                            <Button variant="primary" size="sm" onClick={logic.handleAddNew}>
                                <FaPlus className="text-xs" /> {t('admin_translations.btn.add')}
                            </Button>
                        )}
                    </div>
                </div>

                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-textMuted">
                        <FaSearch className="text-xs" />
                    </div>
                    <input
                        type="text"
                        value={list.searchQuery}
                        onChange={(e) => list.search(e.target.value)}
                        placeholder={t('admin_translations.search_placeholder', 'Пошук перекладів (ключ, або текст)...')}
                        className="w-full pl-9 pr-4 py-2 bg-main/40 border border-border rounded-xl text-xs text-textMain font-medium focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary/15 outline-hidden transition-all"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-surface rounded-2xl border border-border shadow-xs overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <DataTable
                        columns={columns}
                        data={list.pageItems}
                        emptyMessage={emptyMessage}
                    />
                </div>

                <TablePagination page={list.page} totalPages={list.totalPages} onPageChange={list.setPage} t={t} />
            </div>

            <TranslationFormModal logic={logic} />
            <TranslationsAuditModal logic={logic} canDelete={canDo('translations.delete')} />
        </div>
    );
}
