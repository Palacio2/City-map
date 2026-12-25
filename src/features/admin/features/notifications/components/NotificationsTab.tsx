import { FaBullhorn } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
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
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaBullhorn}
                title={t('admin_notifications.tab.title')}
                subtitle={t('admin_notifications.tab.subtitle')}
                count={notifications.length}
                actions={<RefreshButton onClick={() => refetch()} loading={loading} />}
            />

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

            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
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
