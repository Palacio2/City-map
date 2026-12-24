import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

interface PageHeaderProps {
    icon: IconType;
    title: string;
    subtitle?: string;
    /** How many rows the page lists. */
    count?: number | string;
    /** A state shown next to the title. */
    badge?: ReactNode;
    /** The main buttons of the page. */
    actions?: ReactNode;
    /** Search and filters, on their own line. */
    children?: ReactNode;
}

/** The top card of every admin page. */
export function PageHeader({ icon: Icon, title, subtitle, count, badge, actions, children }: PageHeaderProps) {
    return (
        <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-2xs flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div className="flex flex-1 basis-56 items-center gap-3.5 min-w-0">
                    <div className="hidden sm:flex w-11 h-11 bg-primary/10 text-primary rounded-xl border border-primary/20 items-center justify-center text-lg shrink-0">
                        <Icon />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <h2 className="m-0 text-lg sm:text-xl font-bold text-textMain tracking-tight">{title}</h2>
                            {count !== undefined && (
                                <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full tabular-nums">{count}</span>
                            )}
                            {badge}
                        </div>
                        {subtitle && <p className="m-0 mt-0.5 text-textMuted text-sm">{subtitle}</p>}
                    </div>
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
            {children}
        </div>
    );
}
