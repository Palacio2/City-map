import { FaBullhorn, FaSyncAlt } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import DataTable from '@/features/admin/core/ui/DataTable';
import { Loader } from '@/features/admin/core/ui/Loader';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useNotifications } from '../hooks/useNotifications';
import { useNotificationsColumns } from '../hooks/useNotificationsColumns';
import { NotificationForm } from './NotificationForm';

export default function NotificationsTab() {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const {
        notifications, loading, isError, creating, newMessage, setNewMessage,
        newType, setNewType, handleCreate, toggleStatus, deleteNotification, refetch
    } = useNotifications();

    const columns = useNotificationsColumns(toggleStatus, deleteNotification);

    if (loading && notifications.length === 0) {
        return (
            <div className="py-16 text-xs text-textMuted flex flex-col items-center gap-2 bg-surface rounded-2xl border border-border">
                <Loader variant="pulse" size="lg" />
                <div>{t('admin_notifications.tab.loading')}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 w-full pb-4 flex-1 h-full">
            <div className="bg-surface p-5 rounded-2xl border border-border shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-primary-subtle text-primary rounded-xl border border-primary/20 flex items-center justify-center text-base shadow-2xs">
                        <FaBullhorn />
                    </div>
                    <div>
                        <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">
                            {t('admin_notifications.tab.title')}
                        </h2>
                        <p className="m-0 text-textMuted text-xs mt-0.5 font-medium">
                            {t('admin_notifications.tab.subtitle')} ({notifications.length})
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => refetch()}
                    className="p-2.5 text-textMuted hover:text-textMain bg-surface border border-border rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold shadow-2xs self-end sm:self-auto cursor-pointer"
                    title={t('common.refresh')}
                >
                    <FaSyncAlt className={`text-xs ${loading ? 'animate-spin' : ''}`} />
                    <span>{t('common.refresh')}</span>
                </button>
            </div>

            {canDo('notifications.send') && (
                <NotificationForm
                    message={newMessage}
                    onMessageChange={setNewMessage}
                    type={newType}
                    onTypeChange={setNewType}
                    onSubmit={handleCreate}
                    creating={creating}
                />
            )}

            <div className="bg-surface rounded-2xl border border-border shadow-xs overflow-hidden">
                <DataTable
                    columns={columns}
                    data={notifications}
                    emptyMessage={isError ? t('common.error') : t('admin_notifications.tab.empty')}
                    rowClassName={(n) => n.is_active ? 'bg-emerald-500/5' : ''}
                />
            </div>
        </div>
    );
}
