import { lazy } from 'react';

const DashboardTab = lazy(() => import('@/features/admin/features/dashboard/components/DashboardTab'));
const MapTab = lazy(() => import('@/features/admin/features/map/components/MapTab'));
const ParserTab = lazy(() => import('@/features/admin/features/parser/components/ParserTab'));
const ManualTab = lazy(() => import('@/features/admin/features/manual-editor/components/ManualTab'));
const ScraperManager = lazy(() => import('@/features/admin/features/scraper/components/ScraperManager'));
const CommentsTab = lazy(() => import('@/features/admin/features/feedback/comments/components/CommentsTab'));
const FeedbackTab = lazy(() => import('@/features/admin/features/feedback/feedback/components/FeedbackTab'));
const FieldsManager = lazy(() => import('@/features/admin/features/fields/components/FieldsManager'));
const TranslationsManager = lazy(() => import('@/features/admin/features/translations/components/TranslationsManager'));
const NotificationsTab = lazy(() => import('@/features/admin/features/notifications/components/NotificationsTab'));
const UsersTab = lazy(() => import('@/features/admin/features/users/components/UsersTab'));
const AiLogsTab = lazy(() => import('@/features/admin/features/logs/ai/components/AiLogsTab'));
const AuditLogsTab = lazy(() => import('@/features/admin/features/logs/audit/components/AuditLogsTab'));

export function ActiveTab({ tab }: { tab: string }) {
    switch (tab) {
        case 'map': return <MapTab />;
        case 'manual': return <ManualTab />;
        case 'parser': return <ParserTab />;
        case 'scraper': return <ScraperManager />;
        case 'users': return <UsersTab />;
        case 'comments': return <CommentsTab />;
        case 'feedback': return <FeedbackTab />;
        case 'fields': return <FieldsManager />;
        case 'translations': return <TranslationsManager />;
        case 'notifications': return <NotificationsTab />;
        case 'ai': return <AiLogsTab />;
        case 'audit': return <AuditLogsTab />;
        default: return <DashboardTab />;
    }
}
