import { FaPlus, FaRobot } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { Button } from '@/features/admin/core/ui/Button';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useScraperColumns } from '../hooks/useScraperColumns';
import { useScraperManager } from '../hooks/useScraperManager';
import type { ScraperRule } from '../types';
import ScraperRuleModal from './ScraperRuleModal';

const getRowClassName = (row: ScraperRule) => !row.is_active ? 'opacity-50 bg-main' : '';

export default function ScraperManager() {
    const logic = useScraperManager();
    const { canDo } = useActionGuard();
    const { t } = logic;
    const columns = useScraperColumns({ t, canDo, onEdit: logic.handleEdit, onDelete: logic.handleDelete });

    return (
        <div className="flex flex-col gap-6 w-full pb-4 flex-1 h-full">
            <div className="bg-surface p-5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-purple-500/10 text-purple-600 rounded-xl border border-purple-500/20 flex items-center justify-center text-base shadow-2xs">
                        <FaRobot />
                    </div>
                    <div>
                        <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">{t('admin_scraper.tab.title')}</h2>
                        <p className="m-0 text-textMuted text-xs mt-0.5 font-medium">{t('admin_scraper.tab.subtitle')} ({logic.rules.length})</p>
                    </div>
                </div>
                {canDo('scraper.add_rule') && (
                    <Button variant="primary" size="sm" onClick={logic.handleAddNew}>
                        <FaPlus className="text-xs" /> {t('admin_scraper.btn.add')}
                    </Button>
                )}
            </div>

            <div className="bg-surface rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs overflow-hidden">
                <DataTable
                    columns={columns}
                    data={logic.rules}
                    emptyMessage={logic.isLoading ? t('common.loading') : t('admin_scraper.table.empty')}
                    rowClassName={getRowClassName}
                />
            </div>

            <ScraperRuleModal logic={logic} />
        </div>
    );
}
