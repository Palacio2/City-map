import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FaTrashAlt } from 'react-icons/fa';
import { useFormat } from '@/shared/hooks/useFormat';
import { extractBaseVal } from '@/shared/utils/districtExtractors';
import { CategoryIcon } from '@/shared/ui/CategoryIcon';
import { DistrictPhoto } from '@/shared/ui/DistrictPhoto';
import type { FavoriteDistrictCardProps } from '../types';
import { getAllCategoryStats, getAverageRating, getCardStats, getRatingTextClass } from '@/shared/utils/districtRatings';

export const FavoriteDistrictCard = React.memo(({ district, onClick, onCategoryClick, onRemove }: FavoriteDistrictCardProps) => {
  const { t } = useTranslation('db');
  const { getCurrencyInfo, formatPrice } = useFormat();

  const currencyInfo = useMemo(() => {
    const countryName = district.country || (district as unknown as { cities?: { countries?: { name?: string } } })?.cities?.countries?.name || '';
    return getCurrencyInfo(String(countryName));
  }, [district, getCurrencyInfo]);

  const price = extractBaseVal(district, 'average_sale_price_sqm');

  const avgScore = useMemo(() => getAverageRating(getCardStats(district.filterData)), [district.filterData]);
  const stats = useMemo(() => getAllCategoryStats(district.filterData), [district.filterData]);

  const getTranslatedLabel = (key: string) => {
    return t([
      `district.categories.${key}`,
      `groups.${key}`,
      `common.fields.${key}`,
      key
    ], { defaultValue: key });
  };

  return (
    <article
      className="group relative flex flex-col justify-between bg-surface border border-borderClient dark:border-white/10 rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-hover hover:border-primary dark:hover:border-primary transition-all duration-300 focus:outline-hidden focus:ring-2 focus:ring-primary h-full"
      onClick={() => onClick(district)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        // Keys pressed on the nested buttons belong to those buttons.
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(district);
        }
      }}
    >
      {/* Media Block */}
      <div className="relative aspect-[16/10] w-full bg-surface overflow-hidden shrink-0">
        <DistrictPhoto name={district.name} url={district.photo_url} />

        {/* Trash Icon */}
        <button
          type="button"
          className="absolute top-2 left-2 w-8 h-8 rounded-full border-none bg-black/50 backdrop-blur-xs text-white cursor-pointer z-20 transition-all duration-200 flex items-center justify-center hover:bg-danger hover:scale-110"
          onClick={(e) => {
            e.stopPropagation();
            if (district.id !== undefined) onRemove(district.id);
          }}
          title={t('favorites.actions.remove')}
        >
          <FaTrashAlt className="text-[13px]" />
        </button>

        {/* Rating Badge */}
        {avgScore && (
          <div className="absolute top-2 right-2 px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg backdrop-blur-md bg-black/60 border border-white/20 text-white font-bold text-[11px] sm:text-xs flex items-center gap-1 shadow-md z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="tracking-tight">{avgScore}</span>
          </div>
        )}

      </div>

      <div className="p-3 sm:p-4 bg-surface flex flex-col flex-1 gap-3">
        <h3 title={district.name} className="font-heading font-bold text-sm sm:text-base md:text-lg text-textMain tracking-tight truncate m-0">
          {district.name}
        </h3>
        {/* Price display */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-2 border-b border-borderClient/50">
          <span className="text-xs text-textMuted font-bold">
            {t('favorites.labels.price')}
          </span>
          <span className="text-[1.05rem] font-extrabold text-accent font-heading">
            {price !== null ? formatPrice(price, currencyInfo) : t('favorites.status.na')}
          </span>
        </div>

        {/* Every category opens its own figures */}
        <div className="grid gap-1.5 sm:gap-2 grid-cols-1 sm:grid-cols-2">
          {stats.length === 0 ? (
            <div className="sm:col-span-2 text-xs text-textSecondary text-center italic py-2">
              {t('district.status.no_data', { defaultValue: '—' })}
            </div>
          ) : stats.map((stat) => (
            <button
              key={stat.key}
              type="button"
              className="flex items-center justify-between min-w-0 text-xs bg-hover dark:bg-white/5 px-2 py-1.5 rounded-lg group/item border border-transparent hover:border-accent/30 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onCategoryClick(district, stat.key);
              }}
              title={getTranslatedLabel(stat.key)}
            >
              <span className="text-textSecondary flex items-center gap-1 min-w-0 text-left leading-tight group-hover/item:text-textMain transition-colors">
                <span className="text-accent text-[10px] shrink-0"><CategoryIcon categoryKey={stat.key} fallbackIcon={stat.icon} /></span>
                <span className="min-w-0 break-words">{getTranslatedLabel(stat.key)}</span>
              </span>
              <span className={`font-bold shrink-0 ml-1 ${stat.rating ? getRatingTextClass(stat.rating) : 'text-textMuted'}`}>
                {stat.rating ? stat.rating.toFixed(1) : '—'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
});

FavoriteDistrictCard.displayName = 'FavoriteDistrictCard';
