import { useState, useEffect, useMemo, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { FaBars } from 'react-icons/fa';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useDBTranslations } from '@/features/admin/core/hooks/useDBTranslations';
import { Loader } from '@/features/admin/core/ui/Loader';
import LoginTab from '@/features/admin/features/login/components/LoginTab';
import { AccessDenied } from './AccessDenied';
import { ActiveTab } from './ActiveTab';
import { AdminErrorBoundary } from './AdminErrorBoundary';
import AdminSidebar from './AdminSidebar';
import { TabCrashed } from './TabCrashed';

export function AdminPanelContent() {
    const { t } = useTranslation('db');
    const { currentAdmin, loadingAdmin, adminLogout } = useAdmin();
    const { canDo } = useActionGuard();
    useDBTranslations();

    const [activeTab, setActiveTab] = useState<string>(() => {
        return localStorage.getItem('admin_active_tab') || 'dashboard';
    });
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    useEffect(() => {
        if (activeTab) {
            localStorage.setItem('admin_active_tab', activeTab);
        }
    }, [activeTab]);

    const tabTitleMap: Record<string, string> = useMemo(() => ({
        dashboard: t('admin_panel.tabs.dashboard'),
        map: t('admin_panel.tabs.map'),
        manual: t('admin_panel.tabs.manual'),
        parser: t('admin_panel.tabs.parser'),
        scraper: t('admin_panel.tabs.scraper'),
        users: t('admin_panel.tabs.users'),
        comments: t('admin_panel.tabs.comments'),
        feedback: t('admin_panel.tabs.feedback'),
        fields: t('admin_panel.tabs.fields'),
        translations: t('admin_panel.tabs.translations'),
        notifications: t('admin_panel.tabs.notifications'),
        ai: t('admin_panel.tabs.ai'),
        audit: t('admin_panel.tabs.audit'),
    }), [t]);

    if (loadingAdmin) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-main text-textMain gap-3 font-sans">
                <Loader variant="pulse" size="xl" text={t('common.loading')} />
            </div>
        );
    }

    if (!currentAdmin) {
        return <LoginTab />;
    }

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-main font-sans antialiased text-textMain select-none">
            <AdminSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onLogout={adminLogout}
                isMobileOpen={isMobileOpen}
                setIsMobileOpen={setIsMobileOpen}
            />

            <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
                <div className="md:hidden shrink-0 z-10">
                    <header className="h-14 px-4 sm:px-6 bg-surface border-b border-[#d6ccbf] dark:border-[#4a3f37] flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                            <button
                                type="button"
                                onClick={() => setIsMobileOpen(true)}
                                className="p-2 rounded-xl text-textMuted hover:text-textMain hover:bg-hover border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs transition-colors"
                                aria-label="Open navigation menu"
                            >
                                <FaBars className="text-sm" />
                            </button>
                            <h1 className="text-sm sm:text-base font-bold text-textMain tracking-tight m-0 truncate">
                                {tabTitleMap[activeTab] || activeTab}
                            </h1>
                        </div>
                    </header>
                </div>

                <main className={`flex-1 overflow-y-auto scrollbar-thin ${activeTab === 'map' ? 'p-0' : 'p-4 sm:p-6'}`}>
                    {/* The key resets a crashed tab when another one is opened. */}
                    <AdminErrorBoundary key={activeTab} fallback={<TabCrashed />}>
                        <Suspense fallback={
                            <div className="h-full flex items-center justify-center py-20">
                                <Loader variant="dots" size="lg" />
                            </div>
                        }>
                            <div className="w-full h-full flex flex-col">
                                {canDo(activeTab) ? <ActiveTab tab={activeTab} /> : <AccessDenied />}
                            </div>
                        </Suspense>
                    </AdminErrorBoundary>
                </main>
            </div>
        </div>
    );
}
