import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FiUsers, FiBriefcase, FiTrendingUp, FiHome, FiDollarSign } from 'react-icons/fi';
import { useFormat } from '@/shared/hooks/useFormat';
import type { GeneralStats } from '@/shared/types/district.types';

interface HeaderQuickStatsProps {
  readonly general: GeneralStats;
  readonly country?: string;
  readonly isPopulationEstimated?: boolean;
}

export const HeaderQuickStats = ({ general, country, isPopulationEstimated }: HeaderQuickStatsProps) => {
  const { t } = useTranslation('db');
  const { formatNumber, formatPrice, getCurrencyInfo } = useFormat();
  const formatMoney = (value: number) => formatPrice(value, getCurrencyInfo(country));

  const stats: Array<{ key: keyof GeneralStats; label: string; icon: ReactNode; format: (value: number) => string }> = [
    { key: 'population', label: 'common.fields.population', icon: <FiUsers />, format: (value) => `${isPopulationEstimated ? '≈ ' : ''}${formatNumber(value)}` },
    { key: 'averageSalary', label: 'average_salary', icon: <FiBriefcase />, format: formatMoney },
    { key: 'unemploymentRate', label: 'unemployment_rate', icon: <FiTrendingUp />, format: (value) => `${value}%` },
    { key: 'propertyPrice', label: 'common.fields.propertyPricePerSqm', icon: <FiHome />, format: formatMoney },
    { key: 'average_rent_price', label: 'common.fields.average_rent_price', icon: <FiDollarSign />, format: formatMoney }
  ];

  return (
    <div className="flex overflow-x-auto pb-2 gap-3 w-[calc(100%+1rem)] md:w-full -mx-2 px-2 md:mx-0 md:px-0 scrollbar-thin scrollbar-thumb-white/30 hover:scrollbar-thumb-white/50 scrollbar-track-transparent">
      {stats.map(({ key, label, icon, format }) => {
        const value = general[key];
        if (value === undefined || value === null) return null;
        return (
          <div key={key} className="min-w-[130px] md:min-w-[180px] flex-none bg-white/10 backdrop-blur-md border border-white/15 rounded-md p-2.5 md:py-3 md:px-4 flex items-center gap-2.5 md:gap-3 transition-all hover:bg-white/20">
            <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 bg-white/10 rounded-md text-accent shrink-0">
              {icon}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs md:text-[0.7rem] text-white/70 whitespace-nowrap overflow-hidden text-ellipsis mb-0.5">
                {t(label)}
              </span>
              <span className="font-body text-[0.85rem] md:text-[0.95rem] font-semibold text-white whitespace-nowrap">
                {format(value)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
