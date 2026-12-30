import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LocationSelect from '@/features/locationSelect/components/LocationSelect';
import FiltersPanel from '@/features/filters/components/FiltersPanel';
import SeoMeta from '@/shared/seo/SeoMeta';
import { DistrictsMap } from '../components/DistrictsMap';
import { DistrictsSkeleton } from '../components/DistrictsSkeleton';
import { LoadError } from '@/shared/ui/LoadError';
import { usePrefetchDistricts } from '../hooks/useDistrictsQuery';
import { useDistrictMap } from '../hooks/useDistrictMap';

// Downloaded in advance by app/routes/preloadPages.ts, after the list itself.
const DistrictDetailsModal = lazy(() => import('@/features/districtDetails/components/DistrictDetailsModal'));

export default function DistrictMap() {
  const { t } = useTranslation('db');
  const {
    country,
    city,
    isLoading,
    error,
    refetch,
    districtsToDisplay,
    totalCount,
    originalTotal,
    selectedFilters,
    allowedCategories,
    page,
    isModalOpen,
    selectedDistrict,
    selectedCategory,
    handleFiltersChange,
    handlePageChange,
    handleDistrictClick,
    handleCloseModal
  } = useDistrictMap();

  // Stays afterwards, so that the window can slide away when it is closed.
  const [wasOpened, setWasOpened] = useState(isModalOpen);
  if (isModalOpen && !wasOpened) setWasOpened(true);

  const prefetchDistricts = usePrefetchDistricts();

  if (!country || !city) return <LocationSelect onReachCity={prefetchDistricts} />;

  return (
    <div className="flex flex-col w-full box-border overflow-x-hidden">
      <SeoMeta title={t('seo.map.title')} description={t('seo.map.desc')} />
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 w-full max-w-[1440px] mx-auto px-0 sm:px-4 md:px-6 xl:px-8 box-border relative items-start">
        <FiltersPanel
          onFiltersChange={handleFiltersChange}
          selectedFilters={selectedFilters}
          allowedCategories={allowedCategories}
          resultCount={isLoading || error ? undefined : districtsToDisplay.length}
        />
        {isLoading ? (
          <DistrictsSkeleton title={`${city}, ${country}`} />
        ) : error ? (
          <LoadError onRetry={refetch} />
        ) : (
          <DistrictsMap
            districts={districtsToDisplay}
            totalCount={totalCount}
            originalTotal={originalTotal}
            onDistrictClick={handleDistrictClick}
            selectedFilters={selectedFilters}
            page={page}
            onPageChange={handlePageChange}
            onClearFilters={() => handleFiltersChange({})}
          />
        )}
      </div>
      <Suspense fallback={null}>
        {wasOpened && (
          <DistrictDetailsModal
            district={selectedDistrict}
            selectedCategory={selectedCategory}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
          />
        )}
      </Suspense>
    </div>
  );
}
