import { useState, useMemo, memo } from 'react';
import { useTranslation } from 'react-i18next';
import type { DistrictCardProps } from '../types';
import { getAverageRating, getCardStats, getRatingTextClass } from '@/shared/utils/districtRatings';
import { CategoryIcon } from '@/shared/ui/CategoryIcon';
import { DistrictMosaic } from '@/shared/ui/DistrictMosaic';

export const DistrictCard = memo(({ district, onClick, isPriority = false, order = 0 }: DistrictCardProps) => {
  const { t } = useTranslation('db');
  const [imgError, setImgError] = useState(false);

  const stats = useMemo(() => getCardStats(district.filterData), [district.filterData]);
  const avgScore = getAverageRating(stats);
  const topStats = useMemo(() => [...stats].sort((a, b) => b.rating - a.rating).slice(0, 2), [stats]);

  const getTranslatedLabel = (key: string) => {
    return t([
      `district.categories.${key}`,
      `common.categories.${key}`,
      `groups.${key}`,
      `common.fields.${key}`,
      key
    ], { defaultValue: key });
  };

  return (
    <article
      style={{ animationDelay: `${order * 40}ms` }}
      className="group animate-slideUp relative flex flex-col justify-between bg-surface dark:bg-[#141b26] border border-borderClient dark:border-white/10 rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-hover hover:-translate-y-0.5 hover:border-primary dark:hover:border-primary transition-all duration-300 focus:outline-hidden focus:ring-2 focus:ring-primary"
      onClick={() => onClick(district)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(district);
        }
      }}
      aria-label={`${t('district.card.view_details')} ${district.name}`}
    >
      {/* Медіа блок */}
      <div className="relative aspect-[16/10] w-full bg-[#141b26] overflow-hidden shrink-0">
        {district.photo_url && !imgError ? (
          <img
            src={district.photo_url}
            alt={district.name}
            className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 origin-center"
            loading={isPriority ? 'eager' : 'lazy'}
            // @ts-expect-error React 18.2 requires lowercase fetchpriority for DOM node
            fetchpriority={isPriority ? 'high' : 'auto'}
            width="320"
            height="200"
            onError={() => setImgError(true)}
          />
        ) : (
          <DistrictMosaic seed={district.name} className="block w-full h-full text-white/10" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />

        {/* Бейдж рейтингу на фото */}
        {avgScore && (
          <div className="absolute top-2 right-2 px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg backdrop-blur-md bg-black/60 border border-white/20 text-white font-bold text-[10px] sm:text-xs flex items-center gap-1 shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="tracking-tight">{avgScore}</span>
          </div>
        )}

      </div>

      {/* Нижня частина: Варіант 2 (Топ-2 переваги) */}
      <div className="p-3 sm:p-4 bg-surface dark:bg-[#141b26] flex flex-col flex-1">
        <h3
          title={district.name}
          className="font-heading font-bold text-sm sm:text-base md:text-lg text-textMain tracking-tight truncate m-0 mb-3"
        >
          {district.name}
        </h3>

        <div className="flex flex-col gap-1.5 mt-auto border-t border-borderClient/50 pt-3">
          {topStats.length === 0 ? (
            <div className="text-xs text-textSecondary text-center italic py-1">
              {t('district.status.no_data', { defaultValue: '—' })}
            </div>
          ) : (
            <>
              <span className="text-xs text-textMuted font-bold mb-1">
                {t('district.card.top_features', 'Топ переваги')}
              </span>
              {topStats.map((stat) => (
                <div key={stat.key} className="flex items-center justify-between text-xs sm:text-[13px] bg-hover dark:bg-white/5 px-2.5 py-1.5 rounded-lg group/item">
                  <span className="text-textSecondary flex items-center gap-2 truncate group-hover/item:text-textMain transition-colors">
                    <span className="text-accent"><CategoryIcon categoryKey={stat.key} fallbackIcon={stat.icon} /></span>
                    <span className="truncate">{getTranslatedLabel(stat.key)}</span>
                  </span>
                  <span className={`font-bold shrink-0 ml-2 ${getRatingTextClass(stat.rating)}`}>
                    {stat.rating.toFixed(1)}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </article>
  );
});

DistrictCard.displayName = 'DistrictCard';
