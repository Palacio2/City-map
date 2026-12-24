import { FaComments, FaSyncAlt } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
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

    const getFilterClass = (filterName: string) =>
        `px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            filter === filterName
                ? 'bg-primary text-onAccent shadow-xs'
                : 'text-textMuted hover:text-textMain hover:bg-surface'
        }`;

    if (loading) {
        return (
            <div className="py-16 text-xs text-textMuted font-bold flex flex-col items-center gap-2 bg-surface rounded-2xl border border-border">
                <Loader variant="pulse" size="lg" />
                <div>{t('common.loading')}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 w-full pb-4 flex-1 h-full">
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-primary-subtle text-primary rounded-xl border border-primary/20 flex items-center justify-center text-base shadow-2xs">
                        <FaComments />
                    </div>
                    <div>
                        <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">
                            {t('admin_feedback.tab.title')}
                        </h2>
                        <p className="m-0 text-textMuted text-xs mt-0.5 font-medium">
                            {t('admin_feedback.tab.subtitle')} ({filteredMessages.length})
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-auto flex-wrap">
                    <SearchInput className="sm:w-64" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('admin_feedback.tab.search')} />
                    <div className="flex gap-1 bg-main p-1 rounded-2xl border border-border">
                        <button className={getFilterClass('all')} onClick={() => setFilter('all')}>{t('admin_feedback.tab.filter_all')}</button>
                        <button className={getFilterClass('bug')} onClick={() => setFilter('bug')}>{t('admin_feedback.tab.filter_bugs')}</button>
                        <button className={getFilterClass('suggestion')} onClick={() => setFilter('suggestion')}>{t('admin_feedback.tab.filter_suggestions')}</button>
                        <button className={getFilterClass('contact')} onClick={() => setFilter('contact')}>{t('admin_feedback.tab.filter_contacts')}</button>
                    </div>
                    <button
                        onClick={() => refetch()}
                        className="p-2.5 text-textMuted hover:text-textMain bg-surface border border-border rounded-xl transition-colors shadow-2xs cursor-pointer"
                        title={t('common.refresh')}
                    >
                        <FaSyncAlt className="text-xs" />
                    </button>
                </div>
            </div>

            <div className="bg-surface rounded-2xl border border-border shadow-xs overflow-hidden">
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
