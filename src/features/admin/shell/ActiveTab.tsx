import { lazy, type ComponentType } from 'react';
import type { AdminTab } from '@shared/permissions';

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

/** A permission tab without a screen does not compile. */
const TABS: Record<AdminTab, ComponentType> = {
    dashboard: DashboardTab, map: MapTab, manual: ManualTab, parser: ParserTab, scraper: ScraperManager,
    users: UsersTab, comments: CommentsTab, feedback: FeedbackTab, ai: AiLogsTab, fields: FieldsManager,
    translations: TranslationsManager, notifications: NotificationsTab, audit: AuditLogsTab,
};

export function ActiveTab({ tab }: { tab: AdminTab }) {
    const Tab = TABS[tab];
    return <Tab />;
}
