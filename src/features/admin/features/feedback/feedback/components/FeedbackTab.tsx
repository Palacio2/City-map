import { FaComments } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { FilterTabs } from '@/features/admin/core/ui/FilterTabs';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
import DataTable from '@/features/admin/core/ui/DataTable';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import { Loader } from '@/features/admin/core/ui/Loader';
import { useFeedback } from '../hooks/useFeedback';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useFeedbackColumns } from '../hooks/useFeedbackColumns';
import type { FeedbackMessage } from '../types';

export default function FeedbackTab() {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const { loading, isError, filter, setFilter, search, setSearch, filteredMessages, handleDelete, handleStatusChange, refetch } = useFeedback(canDo('feedback.delete'));

    const columns = useFeedbackColumns(handleStatusChange, handleDelete);

    if (loading) {
        return (
            <div className="py-16 text-xs text-textMuted font-bold flex flex-col items-center gap-2 bg-surface rounded-2xl border border-border">
                <Loader variant="pulse" size="lg" />
                <div>{t('common.loading')}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaComments}
                title={t('admin_feedback.tab.title')}
                subtitle={t('admin_feedback.tab.subtitle')}
                count={filteredMessages.length}
                actions={<RefreshButton onClick={() => refetch()} />}
            >
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
                    <SearchInput className="md:max-w-sm" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('admin_feedback.tab.search')} />
                    <FilterTabs
                        value={filter}
                        onChange={setFilter}
                        options={[
                            { id: 'all', label: t('admin_feedback.tab.filter_all') },
                            { id: 'bug', label: t('admin_feedback.tab.filter_bugs') },
                            { id: 'suggestion', label: t('admin_feedback.tab.filter_suggestions') },
                            { id: 'contact', label: t('admin_feedback.tab.filter_contacts') },
                        ]}
                    />
                </div>
            </PageHeader>

            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredMessages}
                    emptyMessage={isError ? t('common.error') : t('admin_feedback.tab.empty_state')}
                    rowClassName={(msg: FeedbackMessage) => msg.status === 'resolved' ? 'opacity-60 transition-opacity hover:opacity-100' : ''}
                />
            </div>
        </div>
    );
}
