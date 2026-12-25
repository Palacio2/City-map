import { FaPlus, FaRobot } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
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
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaRobot}
                title={t('admin_scraper.tab.title')}
                subtitle={t('admin_scraper.tab.subtitle')}
                count={logic.rules.length}
                actions={canDo('scraper.add_rule') && (
                    <Button variant="primary" onClick={logic.handleAddNew}>
                        <FaPlus className="text-xs" /> {t('admin_scraper.btn.add')}
                    </Button>
                )}
            />

            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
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
