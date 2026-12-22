import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import {
    FaChartBar, FaMap, FaEdit, FaCogs, FaRobot, FaUsers, FaComments,
    FaCommentDots, FaDatabase, FaLanguage, FaBullhorn, FaBrain, FaHistory
} from 'react-icons/fa';
import { PERMISSION_SECTIONS, type AdminTab } from '@shared/permissions';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';

const TAB_ICONS: Record<AdminTab, ComponentType<{ className?: string }>> = {
    dashboard: FaChartBar,
    map: FaMap,
    manual: FaEdit,
    parser: FaCogs,
    scraper: FaRobot,
    users: FaUsers,
    comments: FaComments,
    feedback: FaCommentDots,
    ai: FaBrain,
    fields: FaDatabase,
    translations: FaLanguage,
    notifications: FaBullhorn,
    audit: FaHistory,
};

interface SidebarNavProps {
    activeTab: AdminTab;
    onSelect: (tabId: AdminTab) => void;
}

export function SidebarNav({ activeTab, onSelect }: SidebarNavProps) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();

    return (
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6 scrollbar-thin relative z-10">
            {PERMISSION_SECTIONS.map((group) => {
                const visibleTabs = group.tabs.filter((tab) => canDo(tab.id));
                if (visibleTabs.length === 0) return null;

                return (
                    <div key={group.id} className="space-y-1.5">
                        <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-textMuted/80 font-mono select-none">
                            {t(`admin_panel.sections.${group.id}`)}
                        </div>

                        <div className="space-y-1">
                            {visibleTabs.map((item) => {
                                const Icon = TAB_ICONS[item.id];
                                const isActive = activeTab === item.id;

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        aria-current={isActive ? 'page' : undefined}
                                        onClick={() => onSelect(item.id)}
                                        className={`w-full flex items-center px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 relative group cursor-pointer text-left ${
                                            isActive
                                                ? 'bg-primary/12 text-primary font-bold shadow-2xs border border-primary/20'
                                                : 'text-textMuted hover:text-textMain hover:bg-hover/80 border border-transparent'
                                        }`}
                                    >
                                        {/* Лівий індикатор активності */}
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full shadow-[0_0_8px_rgba(5,150,105,0.7)]" />
                                        )}

                                        {/* Внутрішній контейнер із GPU-композитингом */}
                                        <div className="flex items-center gap-3 min-w-0 transform-gpu will-change-transform transition-transform duration-150 ease-out group-hover:translate-x-0.5">
                                            <span className="w-5 h-5 flex items-center justify-center shrink-0">
                                                <Icon className={`text-base transition-colors duration-150 ${
                                                    isActive ? 'text-primary' : 'text-textMuted group-hover:text-primary'
                                                }`} />
                                            </span>
                                            <span className="truncate leading-none">{t(`admin_panel.tabs.${item.id}`)}</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
