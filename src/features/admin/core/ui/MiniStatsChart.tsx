import React, { useMemo } from 'react';
import { FaFilter } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';

interface MiniStatsChartProps {
    data: Array<{ label: string; value: number }>;
    title: string;
    currentFilter?: number;
    onFilterChange?: (days: number) => void;
}

const MiniStatsChart: React.FC<MiniStatsChartProps> = ({ data, title, currentFilter = 7, onFilterChange }) => {
    const { t } = useTranslation('db');
    const [isOpen, setIsOpen] = React.useState(false);

    const maxValue = useMemo(() => {
        return Math.max(...data.map(item => item.value), 1);
    }, [data]);

    // A narrow screen, or a month on any screen, has no room for the date under every column.
    const labelStep = Math.ceil(data.length / 7);

    const filterOptions = [
        { label: t('admin.ui.mini_stats_chart.filter_7_days'), value: 7 },
        { label: t('admin.ui.mini_stats_chart.filter_14_days'), value: 14 },
        { label: t('admin.ui.mini_stats_chart.filter_30_days'), value: 30 },
    ];

    const currentLabel = filterOptions.find(opt => opt.value === currentFilter)?.label || t('admin.ui.mini_stats_chart.filter');

    return (
        <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border flex flex-col gap-4 shadow-2xs">
            <div className="flex items-center justify-between">
                <h3 className="m-0 text-sm sm:text-base font-semibold text-textMain tracking-tight">
                    {title}
                </h3>
                <div className="relative">
                    <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(!isOpen)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-primary/70 hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                    >
                        <FaFilter className="text-xs" />
                        <span>{currentLabel}</span>
                    </button>
                    {isOpen && (
                        <div className="absolute right-0 mt-1.5 w-44 bg-surface border border-primary/20 rounded-2xl shadow-xl shadow-black/10 z-50 py-1.5 backdrop-blur-md">
                            {filterOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => {
                                        onFilterChange?.(opt.value);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full text-left px-3.5 py-2 text-xs font-medium hover:bg-primary/5 transition-colors ${currentFilter === opt.value ? 'text-primary font-bold bg-primary/10' : 'text-textMain'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="relative w-full h-[180px] sm:h-[220px] flex flex-col justify-end pt-8 pb-2">
                <div className="absolute inset-x-0 inset-y-6 flex flex-col justify-between pointer-events-none opacity-50">
                    <div className="border-b border-dashed border-primary/20 w-full"></div>
                    <div className="border-b border-dashed border-primary/20 w-full"></div>
                    <div className="border-b border-dashed border-primary/20 w-full"></div>
                    <div className="border-b border-primary/20 w-full"></div>
                </div>
                <div className="flex items-end justify-between gap-1 sm:gap-4 h-full relative z-10 px-2">
                    {data.map((item, index) => {
                        const heightPct = item.value > 0 ? Math.max((item.value / maxValue) * 100, 6) : 0;
                        const opacityClass = index > data.length - 3
                            ? 'bg-primary shadow-md shadow-primary/40'
                            : 'bg-primary/20 hover:bg-primary/50';
                        return (
                            <div key={index} className="flex-1 min-w-0 flex flex-col items-center h-full justify-end group">
                                <div className="w-full flex items-end justify-center h-full relative">
                                    <div
                                        className={`w-full max-w-[44px] rounded-t-lg transition-all duration-500 ease-out cursor-pointer ${opacityClass}`}
                                        style={{ height: `${heightPct}%` }}
                                    >
                                        <span aria-hidden="true" className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-semibold py-0.5 px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-20 whitespace-nowrap">
                                            {item.value}
                                        </span>
                                    </div>
                                </div>
                                <span className="text-xs text-textMuted mt-2 h-4 leading-4 w-full flex justify-center whitespace-nowrap">
                                    <span className={index % labelStep ? (data.length > 14 ? 'sr-only' : 'max-lg:sr-only') : ''}>{item.label}</span><span className="sr-only">: {item.value}</span>
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default React.memo(MiniStatsChart);