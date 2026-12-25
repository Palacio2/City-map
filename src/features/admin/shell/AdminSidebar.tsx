import { useDialog } from '@/shared/hooks/useDialog';
import { useTranslation } from 'react-i18next';
import { FaShieldAlt, FaTimes } from 'react-icons/fa';
import type { AdminTab } from '@shared/permissions';
import type { AdminSidebarProps } from '@/features/admin/core/types/admin.types';
import { SidebarBackground } from './SidebarBackground';
import { SidebarNav } from './SidebarNav';
import { SidebarProfile } from './SidebarProfile';

export default function AdminSidebar({ 
    activeTab, 
    setActiveTab, 
    onLogout, 
    isMobileOpen = false, 
    setIsMobileOpen 
}: AdminSidebarProps) {
    const { t } = useTranslation('db');
    const menuRef = useDialog<HTMLElement>(isMobileOpen, () => setIsMobileOpen?.(false));
    const handleSelectTab = (tabId: AdminTab) => {
        setActiveTab(tabId);
        if (setIsMobileOpen) {
            setIsMobileOpen(false);
        }
    };

    return (
        <>
            {/* Мобільний Backdrop */}
            {isMobileOpen && (
                <div 
                    onClick={() => setIsMobileOpen?.(false)}
                    className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-[1090] transition-opacity duration-200 animate-fadeIn"
                    aria-hidden="true"
                />
            )}

            <aside
                ref={menuRef}
                className={`
                    w-72 h-full bg-surface border-r border-border flex flex-col justify-between select-none 
                    transition-[transform,visibility] duration-300 ease-in-out shrink-0 overflow-hidden z-[1100] md:z-auto
                    fixed md:static md:relative inset-y-0 left-0
                    ${isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full invisible md:translate-x-0 md:visible shadow-none'}
                `}
            >
                <SidebarBackground />

                {/* Хедер бренду */}
                <div className="p-5 border-b border-border/70 flex items-center justify-between relative z-10 bg-surface/75 backdrop-blur-md">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-primary/12 text-primary border border-primary/25 flex items-center justify-center text-xl shadow-2xs shrink-0">
                            <FaShieldAlt />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="font-serif font-bold text-lg text-textMain tracking-tight leading-none truncate">
                                KVARTAL
                            </span>
                            <span className="text-xs font-mono font-bold text-primary uppercase tracking-widest mt-1.5">
                                ADMIN CENTER
                            </span>
                        </div>
                    </div>

                    {setIsMobileOpen && (
                        <button
                            type="button"
                            onClick={() => setIsMobileOpen(false)}
                            className="md:hidden p-2 rounded-xl text-textMuted hover:text-textMain hover:bg-hover transition-colors cursor-pointer"
                            aria-label={t('common.close')}
                        >
                            <FaTimes className="text-sm" />
                        </button>
                    )}
                </div>

                <SidebarNav activeTab={activeTab} onSelect={handleSelectTab} />
                <SidebarProfile onLogout={onLogout} />
            </aside>
        </>
    );
}
