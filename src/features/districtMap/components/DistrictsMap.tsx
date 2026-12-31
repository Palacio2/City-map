import { useMemo, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaCity, FaSearch } from 'react-icons/fa';
import { EmptyStateIcon } from '@/shared/ui/EmptyStateIcon';
import { countActiveFilters } from '@/features/filters/utils/filterLogic';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import type { DistrictsMapProps } from '../types';
import { DistrictCard } from './DistrictCard';
import { Pagination } from './Pagination';

const ITEMS_PER_PAGE = 12; // Ідеально кратно для 2, 3 та 4 колонок

export const DistrictsMap = ({
  districts,
  onDistrictClick,
  selectedFilters = {},
  totalCount,
  originalTotal,
  page,
  onPageChange,
  onClearFilters
}: DistrictsMapProps) => {
  const { t } = useTranslation('db');
  const { country, city } = useParams<{ country: string; city: string }>();
  const { isGuest } = useSubscription();
  const totalPages = Math.ceil(districts.length / ITEMS_PER_PAGE);
  // The page comes from the address and may be out of range.
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const shownPage = useRef(currentPage);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const paginatedDistricts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return districts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [districts, currentPage]);

  const hasActiveFilters = countActiveFilters(selectedFilters) > 0;
  const shownCount = districts.length;
  const filteredTotal = totalCount || shownCount;
  const dbTotal = originalTotal || filteredTotal;

  useEffect(() => {
    if (shownPage.current === currentPage) return;
    shownPage.current = currentPage;
    if (mapContainerRef.current) {
      const yOffset = -80;
      const y = mapContainerRef.current.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, [currentPage]);

  return (
    <div
      className="flex-1 w-full min-w-0 h-auto min-h-[calc(100dvh-var(--header-height))] lg:min-h-[500px] lg:h-[calc(100dvh-var(--header-height)-40px)] lg:sticky lg:top-[calc(var(--header-height)+20px)] sm:bg-surface sm:rounded-2xl md:rounded-3xl sm:p-5 md:p-6 sm:shadow-xs lg:shadow-glass sm:border border-borderClient flex flex-col overflow-hidden mb-8 lg:mb-0"
      ref={mapContainerRef}
    >
      {/* Верхня інформаційна панель */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 sm:mb-4 shrink-0 pb-2.5 sm:pb-3.5 sm:border-b border-borderClient">
        <div>
          {/* The router has already decoded the params. */}
          <h1 className="text-textMain font-heading text-2xl font-bold tracking-tight m-0">
            {city}, {country}
          </h1>
          {districts.some(({ verified }) => verified === false) && (
            <p className="m-0 mt-1 text-xs text-textSecondary">{t('district.status.unverified')}</p>
          )}
        </div>
        {districts.length > 0 && (
          <div className="self-start sm:self-auto">
            <span className="inline-flex items-center bg-body py-0.5 sm:py-1 px-2.5 sm:px-3 rounded-full text-xs text-textSecondary border border-borderClient font-medium">
              {t('district.status.stats_shown', { shown: isGuest ? shownCount : filteredTotal, total: dbTotal })}
              {isGuest && filteredTotal > shownCount && (
                <span className="ml-1 text-accent font-semibold">
                  (+{filteredTotal - shownCount})
                </span>
              )}
            </span>
          </div>
        )}
      </div>

      {districts.length === 0 ? (
        <div className="flex-1 flex items-center justify-center h-full px-4 sm:px-0">
          <div className="text-center text-textSecondary p-6 sm:p-8 flex flex-col items-center gap-3">
            <EmptyStateIcon icon={hasActiveFilters ? FaSearch : FaCity} />
            <h3 className="m-0 font-heading text-base sm:text-lg font-bold text-textMain">
              {hasActiveFilters ? t('district.status.not_found_title') : t('district.status.no_data_title')}
            </h3>
            <p className="m-0 text-xs text-textSecondary max-w-[280px]">
              {hasActiveFilters ? t('district.status.not_found_text') : t('district.status.city_empty_text')}
            </p>
            {hasActiveFilters && (
              <button type="button" className="ui-button-primary" onClick={onClearFilters}>{t('filter.panel.clear')}</button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 relative">
          <div className="flex-1 flex flex-col overflow-hidden">
            <div key={currentPage} className="flex-1 overflow-y-auto overflow-x-hidden p-0.5 sm:p-1 custom-scrollbar">
              {/* 2 колонки на мобільних, 2 на планшетах, 3 на десктопі, 4 на широких моніторах */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 pb-4">
                {paginatedDistricts.map((district, index) => (
                  <DistrictCard
                    key={district.id}
                    district={district}
                    onClick={onDistrictClick}
                    isPriority={index < 4}
                    order={index}
                  />
                ))}
              </div>
            </div>

            {/* Пагінація */}
            {totalPages > 1 && (
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
