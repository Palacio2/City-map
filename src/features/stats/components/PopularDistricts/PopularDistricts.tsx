import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import DistrictDetailsModal from '@/features/districtDetails/components/DistrictDetailsModal';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { usePopularDistricts } from '../../hooks/usePopularDistricts';
import LocationSelectorModal from './LocationSelectorModal';
import PopularDistrictCard from './PopularDistrictCard';

export default function PopularDistricts() {
  const { t } = useTranslation('db');
  const [viewingDistrict, setViewingDistrict] = useState<TransformedDistrict | null>(null);
  const {
    districts, selectedLocation, isLoading, hasError, isModalOpen, setIsModalOpen, handleLocationSubmit,
  } = usePopularDistricts();

  return (
    <div className="mb-4">
      <div className="flex justify-end mb-6">
        <button className="bg-surface text-textMain border border-borderClient px-4 py-2 rounded-lg font-semibold text-sm cursor-pointer transition-all font-heading uppercase tracking-widest hover:bg-hover hover:border-accent dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10" onClick={() => setIsModalOpen(true)}>
          {selectedLocation ? `${selectedLocation.city}, ${selectedLocation.country}` : t('stats.actions.select_city')}
        </button>
      </div>
      
      <div className="min-h-[200px]">
        {isLoading ? (
          <div className="flex justify-center items-center h-[200px] text-accent">
            <div className="w-8 h-8 border-4 border-t-accent border-borderClient rounded-full animate-spin"></div>
          </div>
        ) : hasError ? (
          <div role="alert" className="text-center p-10 bg-body rounded-lg text-textSecondary border-2 border-dashed border-borderClient">{t('stats.errors.unknown')}</div>
        ) : districts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {districts.map(district => (
              <PopularDistrictCard key={district.id} district={district} location={selectedLocation} onOpen={setViewingDistrict} />
            ))}
          </div>
        ) : (
          <div className="text-center p-10 bg-body rounded-lg text-textSecondary border-2 border-dashed border-borderClient">{t('stats.popular_districts.empty')}</div>
        )}
      </div>
      
      {isModalOpen && <LocationSelectorModal onClose={() => setIsModalOpen(false)} onSubmit={handleLocationSubmit} />}

      <DistrictDetailsModal 
        district={viewingDistrict}
        selectedCategory={null}
        isOpen={!!viewingDistrict}
        onClose={() => setViewingDistrict(null)}
      />
    </div>
  );
}

