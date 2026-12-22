import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaChevronLeft, FaChevronRight, FaPlus } from 'react-icons/fa';
import { useTrackedDistricts } from '../../hooks/useTrackedDistricts';
import type { TrackedDistrict } from '../../types';
import LocationSelectorModal from '../PopularDistricts/LocationSelectorModal';
import ConfirmationModal from './ConfirmationModal';
import TrackedDistrictCard from './TrackedDistrictCard';

export default function TrackedDistricts({ districts }: { districts?: TrackedDistrict[] }) {
  const { t } = useTranslation('db');
  const navigate = useNavigate();
  const {
    trackedItems, visibleItems, isLoading, hasError, refetch, currentPage, totalPages, setCurrentPage,
    isModalOpen, setIsModalOpen, isAdding, handleAddSubmit, districtToDelete, setDistrictToDelete, confirmDelete,
  } = useTrackedDistricts(districts);

  const handleNavigate = (item: TrackedDistrict) => {
    if (item.city && item.country && item.district) {
      navigate(`/map/${encodeURIComponent(item.country)}/${encodeURIComponent(item.city)}?district=${encodeURIComponent(item.district)}`);
    }
  };

  if (isLoading) {
    return <div className="text-center p-12 text-textSecondary bg-body rounded-xl border border-dashed border-borderClient font-heading">{t('stats.status.loading')}</div>;
  }

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row justify-end items-center gap-4 mb-8 pb-6 border-b border-borderClient dark:border-white/10 w-full">
        <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto">
          {totalPages > 1 && (
            <div className="flex items-center gap-2 bg-body dark:bg-transparent p-1 rounded-lg border border-borderClient dark:border-white/10">
              <button className="bg-surface dark:bg-white/5 border border-borderClient dark:border-white/10 w-8 h-8 rounded-sm flex items-center justify-center cursor-pointer transition-all text-textSecondary text-xs hover:not-disabled:bg-hover dark:hover:not-disabled:bg-white/10 hover:not-disabled:text-textMain hover:not-disabled:border-accent disabled:opacity-50 disabled:cursor-not-allowed" aria-label={t('billing.actions.prev')} onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 0}>
                <FaChevronLeft />
              </button>
              <span className="text-sm text-textSecondary font-semibold min-w-[40px] text-center tabular-nums">{currentPage + 1} / {totalPages}</span>
              <button className="bg-surface dark:bg-white/5 border border-borderClient dark:border-white/10 w-8 h-8 rounded-sm flex items-center justify-center cursor-pointer transition-all text-textSecondary text-xs hover:not-disabled:bg-hover dark:hover:not-disabled:bg-white/10 hover:not-disabled:text-textMain hover:not-disabled:border-accent disabled:opacity-50 disabled:cursor-not-allowed" aria-label={t('billing.actions.next')} onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage >= totalPages - 1}>
                <FaChevronRight />
              </button>
            </div>
          )}
          <button className="flex items-center gap-2 bg-surface text-accent border border-borderClient px-4 py-2 rounded-lg font-semibold text-sm cursor-pointer transition-all font-heading uppercase tracking-widest hover:not-disabled:bg-hover hover:not-disabled:border-accent dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10" onClick={() => setIsModalOpen(true)} disabled={isAdding}>
            <FaPlus /> {isAdding ? '...' : t('stats.actions.add')}
          </button>
        </div>
      </div>

      {hasError ? (
        <div role="alert" className="text-center p-12 text-textSecondary bg-body rounded-xl border border-dashed border-borderClient font-heading">
          <p>{t('stats.errors.unknown')}</p>
          <button className="ui-button-outline" onClick={() => { void refetch(); }}>{t('stats.actions.retry')}</button>
        </div>
      ) : trackedItems.length === 0 ? (
        <div className="text-center p-12 text-textSecondary bg-body rounded-xl border border-dashed border-borderClient font-heading">
          <p>{t('stats.tracked_districts.empty')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {visibleItems.map((item) => (
              <TrackedDistrictCard key={item.id} item={item} onOpen={handleNavigate} onDelete={setDistrictToDelete} />
            ))}
        </div>
      )}
      
      {isModalOpen && (
        <LocationSelectorModal 
          onClose={() => setIsModalOpen(false)} 
          onSubmit={handleAddSubmit}
          includeDistrict={true}
          trackedLocations={trackedItems} 
        />
      )}

      <ConfirmationModal
        isOpen={districtToDelete !== null}
        onClose={() => setDistrictToDelete(null)}
        onConfirm={confirmDelete}
        title={t('stats.modals.delete_title')}
        message={t('stats.modals.delete_confirm')}
      />
    </div>
  );
}
