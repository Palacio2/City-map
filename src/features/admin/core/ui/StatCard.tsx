import React from 'react';
import { IconType } from 'react-icons';
import { FaArrowUp, FaArrowDown, FaMinus } from 'react-icons/fa';

export interface StatCardProps {
    title: string;
    value: number | string;
    icon: IconType;
    variant?: 'primary' | 'purple' | 'warning' | 'success' | 'danger';
    trend?: string;
    trendType?: 'up' | 'down' | 'neutral';
    badgeText?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    icon: Icon,
    variant = 'primary',
    trend,
    trendType = 'up',
    badgeText
}) => {
    const colors = {
        primary: 'text-primary bg-primary/10 border-primary/20',
        purple: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
        warning: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
        success: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        danger: 'text-rose-500 bg-rose-500/10 border-rose-500/20'
    }[variant];

    return (
        <div className="bg-surface p-3.5 sm:p-4 rounded-2xl border border-border shadow-2xs flex items-center gap-3 sm:gap-4">
            <div className={`hidden sm:flex w-12 h-12 rounded-2xl border items-center justify-center text-xl shrink-0 shadow-2xs ${colors}`}>
                <Icon />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-semibold text-textMuted truncate">
                        {title}
                    </span>
                    {badgeText && (
                        <span className={`text-xs tabular-nums font-bold px-1.5 py-0.5 rounded-sm border ${colors}`}>
                            {badgeText}
                        </span>
                    )}
                </div>

                <div className="flex items-baseline justify-between gap-2 mt-0.5">
                    <span className="text-2xl font-extrabold font-sans text-textMain tracking-tight">
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </span>
                    {trend && (
                        <span className={`text-xs tabular-nums font-bold flex items-center gap-0.5 shrink-0 ${
                            trendType === 'up' ? 'text-emerald-500' :
                            trendType === 'down' ? 'text-rose-500' :
                            'text-textMuted'
                        }`}>
                            {trendType === 'up' && <FaArrowUp />}
                            {trendType === 'down' && <FaArrowDown />}
                            {trendType === 'neutral' && <FaMinus />}
                            {trend}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};