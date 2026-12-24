import { useTranslation } from 'react-i18next';
import LocationSelect from '@/features/locationSelect/components/LocationSelect';
import FiltersPanel from '@/features/filters/components/FiltersPanel';
import SeoMeta from '@/shared/seo/SeoMeta';
import DistrictDetailsModal from '@/features/districtDetails/components/DistrictDetailsModal';
import { DistrictsMap } from '../components/DistrictsMap';
import { LoadError } from '@/shared/ui/LoadError';
import { useDistrictMap } from '../hooks/useDistrictMap';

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

  if (!country || !city) return <LocationSelect />;

  return (
    <div className="flex flex-col w-full box-border overflow-x-hidden">
      <SeoMeta title={t('seo.map.title')} description={t('seo.map.desc')} />
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 w-full max-w-[1440px] mx-auto px-0 sm:px-4 md:px-6 xl:px-8 box-border relative items-start">
        <FiltersPanel
          onFiltersChange={handleFiltersChange}
          selectedFilters={selectedFilters}
          allowedCategories={allowedCategories}
        />
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px] md:min-h-[50dvh] bg-surface rounded-xl border border-borderClient shadow-glass animate-fadeIn">
            <div className="w-12 h-12 rounded-full border-[3px] border-accent/15 border-t-accent animate-spin mb-6" />
            <p className="text-textSecondary font-heading tracking-widest text-[0.95rem] m-0 font-medium uppercase">
              {t('district.status.loading')}
            </p>
          </div>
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
      <DistrictDetailsModal
        district={selectedDistrict}
        selectedCategory={selectedCategory}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
