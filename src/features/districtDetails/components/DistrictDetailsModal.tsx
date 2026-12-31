import { Suspense, lazy, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { FaChartBar } from 'react-icons/fa';
import { EmptyStateIcon } from '@/shared/ui/EmptyStateIcon';
import SeoMeta from '@/shared/seo/SeoMeta';
import { PDF_CONTAINER_ID, useDistrictDetailsModal } from '../hooks/useDistrictDetailsModal';
import type { DistrictDetailsModalProps } from '../types';
import { DistrictComments } from '@/features/comments/components/DistrictComments';
import { DistrictOverview } from './DistrictOverview';
import { HeaderSection } from './HeaderSection';
import { ModalFooter } from './ModalFooter';

const DistrictGeoMapModal = lazy(() => import('./DistrictGeoMapModal'));
const ExportSettingsModal = lazy(() => import('@/features/reportBrand/components/ExportSettingsModal'));
const DistrictPdfTemplate = lazy(() => import('./DistrictPdfTemplate'));

/** Inside Suspense it appears together with the loaded content, and reports that once. */
function WhenShown({ onShown }: { readonly onShown: () => void }) {
  const isReported = useRef(false);
  useEffect(() => {
    if (isReported.current) return;
    isReported.current = true;
    onShown();
  }, [onShown]);
  return null;
}

export default function DistrictDetailsModal({
  district,
  selectedCategory,
  isOpen,
  onClose
}: DistrictDetailsModalProps) {
  const { t } = useTranslation('db');
  const {
    dialogRef,
    currentDistrict,
    cityName,
    isGuest,
    isRealtor,
    shouldRender,
    isAnimatingOut,
    isMapOpen,
    setIsMapOpen,
    isCommentsOpen,
    setIsCommentsOpen,
    view,
    setView,
    isDownloading,
    startPdf,
    isPdfMounted,
    pdfPhoto,
    pdfBrand,
    isBrandOpen,
    setIsBrandOpen,
    handlePdfReady,
  } = useDistrictDetailsModal({ district, isOpen, onClose });

  if (!shouldRender || !currentDistrict) return null;

  const districtTitle = [currentDistrict.name, cityName].filter(Boolean).join(', ');
  const districtDesc = t('district.seo.description', {
    district: currentDistrict.name,
    city: cityName || '',
  });

  const modalContent = (
    <>
      <SeoMeta title={districtTitle} description={districtDesc} />
      <div className={`fixed inset-0 bg-black/60 dark:bg-black/85 backdrop-blur-[var(--glass-blur)] z-[2000] flex items-end sm:items-center justify-center p-0 sm:p-6 md:p-8 ${isAnimatingOut ? 'animate-fadeOutOverlay' : 'animate-fadeInOverlay'}`}>
        <button
          type="button"
          className="absolute inset-0 w-full h-full bg-transparent border-none appearance-none cursor-default z-0"
          onClick={onClose}
          aria-label={t('district.actions.close', 'Закрити')}
          tabIndex={-1}
        />
        <dialog
          ref={dialogRef}
          open
          aria-modal="true"
          className={`bg-surface rounded-t-3xl rounded-b-none sm:rounded-3xl w-full max-w-[1000px] h-[90dvh] sm:h-auto sm:max-h-[85dvh] md:max-h-[90dvh] flex flex-col relative overflow-hidden border border-borderClient shadow-[0_-10px_40px_rgba(0,0,0,0.3)] sm:shadow-[0_10px_40px_rgba(0,0,0,0.4)] md:shadow-modal m-0 p-0 z-10 ${
            isAnimatingOut
              ? 'animate-slideDownMobile sm:animate-slideDownModal'
              : 'animate-slideUpMobile sm:animate-slideUpModal'
          }`}
          onClick={e => e.stopPropagation()}
          aria-labelledby="district-modal-title"
        >
          <HeaderSection
            district={currentDistrict}
            onClose={onClose}
            isRealtor={isRealtor}
            isGuest={isGuest}
            onDownloadPdf={() => void startPdf()}
            onBrandedPdf={() => setIsBrandOpen(true)}
            isDownloading={isDownloading}
            onOpenMap={() => setIsMapOpen(true)}
            onOpenComments={() => setIsCommentsOpen(true)}
          />

          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 md:p-8 bg-body custom-scrollbar relative">
            {isCommentsOpen ? (
              <>
                <div className="flex items-center gap-3 mb-6 border-b border-borderClient pb-4">
                  <button
                    onClick={() => setIsCommentsOpen(false)}
                    className="w-8 h-8 rounded-full bg-body border border-borderClient flex items-center justify-center text-textSecondary hover:text-textMain hover:bg-hover transition-colors"
                    aria-label={t('common.actions.close_text')}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                  </button>
                  <h2 className="text-lg sm:text-xl font-heading font-semibold text-textMain m-0">{t('comments.title')}</h2>
                </div>
                <DistrictComments districtId={String(currentDistrict.id)} />
              </>
            ) : currentDistrict.filterData ? (
              <>
                <DistrictOverview district={currentDistrict} selectedCategory={selectedCategory} view={view} onViewChange={setView} />
                {(currentDistrict.verified === false || currentDistrict.populationEstimated) && (
                  <p className="m-0 mt-4 text-xs text-textSecondary">
                    {currentDistrict.verified === false && `${t('district.status.unverified')} `}
                    {currentDistrict.populationEstimated && t('district.status.population_estimated')}
                  </p>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center p-16 px-8 text-center text-textSecondary h-full">
                <EmptyStateIcon icon={FaChartBar} />
                <h3 className="m-0 font-heading text-xl text-textMain">{t('district.status.no_data_title')}</h3>
                <p className="m-0 mt-2">{t('district.status.no_data_text')}</p>
              </div>
            )}
          </div>
          <ModalFooter onClose={onClose} />
        </dialog>
      </div>

      <Suspense fallback={null}>
        {isMapOpen && district && (
          <DistrictGeoMapModal
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            districtId={district.id}
            districtName={district.name}
          />
        )}
      </Suspense>

      {isRealtor && isBrandOpen && (
        <Suspense fallback={null}>
          <ExportSettingsModal isOpen onClose={() => setIsBrandOpen(false)} onConfirm={settings => void startPdf(settings)} />
        </Suspense>
      )}

      {!isGuest && isPdfMounted && (
        <Suspense fallback={null}>
          <div id={PDF_CONTAINER_ID} className="fixed -left-[10000px] top-0 -z-10 w-[794px]">
            <DistrictPdfTemplate district={district} photoOverride={pdfPhoto} brand={pdfBrand} view={selectedCategory ? 'figures' : view} />
          </div>
          <WhenShown onShown={handlePdfReady} />
        </Suspense>
      )}
    </>
  );

  return createPortal(modalContent, document.body);
}
