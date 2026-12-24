import { useTranslation } from 'react-i18next';
import { FaSignOutAlt } from 'react-icons/fa';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';

export function SidebarProfile({ onLogout }: { onLogout?: () => void }) {
    const { t } = useTranslation('db');
    const { currentAdmin } = useAdmin();
    const { isSuperAdmin } = useActionGuard();

    const email = currentAdmin?.email || 'admin@kvartals.com';
    const roleName = isSuperAdmin ? 'Super Admin' : (currentAdmin?.role || 'Admin');
    const userInitials = email.substring(0, 2).toUpperCase();

    return (
        <div className="p-3.5 border-t border-border/70 bg-main/40 relative z-10 backdrop-blur-xs">
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-surface border border-border shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary border border-primary/25 flex items-center justify-center font-mono font-bold text-sm shrink-0">
                        {userInitials}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-textMain truncate" title={email}>
                            {email}
                        </span>
                        <div className="mt-1 flex items-center">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-mono font-bold tracking-wider border shadow-2xs select-none ${
                                isSuperAdmin 
                                    ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25' 
                                    : 'bg-primary/10 text-primary border-primary/25'
                            }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                    isSuperAdmin ? 'bg-purple-500 animate-pulse' : 'bg-emerald-500'
                                }`} />
                                {roleName.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>

                {onLogout && (
                    <button
                        type="button"
                        onClick={onLogout}
                        title={t('admin_panel.sidebar.logout')}
                        className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors shrink-0 ml-1 cursor-pointer"
                    >
                        <FaSignOutAlt className="text-sm" />
                    </button>
                )}
            </div>
        </div>
    );
}
