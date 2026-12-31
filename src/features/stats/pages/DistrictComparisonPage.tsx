import { useTranslation } from 'react-i18next';
import { EmptyStateIcon } from '@/shared/ui/EmptyStateIcon';
import { FaArrowLeft, FaBalanceScale, FaFilePdf, FaTimes } from 'react-icons/fa';
import { MAX_COMPARED_DISTRICTS } from '@shared/planRules';
import { ROUTES } from '@shared/routes';
import { useGoBack } from '@/shared/hooks/useGoBack';
import Loader from '@/shared/ui/Loader';
import ComparisonTable from '../components/DistrictComparison/ComparisonTable';
import ExportSettingsModal from '@/features/reportBrand/components/ExportSettingsModal';
import PdfReportTemplate from '../components/DistrictComparison/PdfReportTemplate';
import LocationSelectorModal from '../components/PopularDistricts/LocationSelectorModal';
import { PDF_CONTAINER_ID, useDistrictComparison } from '../hooks/useDistrictComparison';

export default function DistrictComparisonPage() {
  const { t } = useTranslation('db');
  const goBack = useGoBack(ROUTES.stats);
  const {
    config, selectedDistricts, displayDistricts, exportData, isDownloading, hasError, isLoadingData, refetch,
    isModalOpen, setIsModalOpen, isExportModalOpen, setIsExportModalOpen,
    handleSelect, handleExportConfirm, clearSelection,
  } = useDistrictComparison();

  return (
    <div className="flex flex-col w-full max-w-[1440px] mx-auto md:px-6 xl:px-8 py-2 md:py-8 box-border min-h-[calc(100vh-var(--header-height))] animate-fadeIn">
      <div className="mb-6 flex items-center justify-between">
        <button 
          onClick={goBack} 
          className="flex items-center gap-2 text-textSecondary hover:text-accent transition-colors font-semibold text-[0.95rem] bg-transparent border-none cursor-pointer p-0 m-0"
        >
          <FaArrowLeft /> {t('stats.actions.back')}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="m-0 font-heading text-2xl md:text-3xl font-bold text-textMain">{t('stats.comparison.title')}</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="m-0 text-[0.95rem] text-textSecondary">
              {t('stats.comparison.subtitle')}
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {selectedDistricts.length > 0 && (
            <button 
              className="bg-transparent border-none text-danger text-[0.9rem] font-semibold cursor-pointer transition-colors hover:text-danger/70 flex items-center gap-1.5 p-0" 
              onClick={clearSelection}
            >
              <FaTimes /> {t('stats.actions.clear_selection')}
            </button>
          )}
          <button className="ui-button-outline !py-2.5 max-sm:!px-4 max-sm:text-sm whitespace-nowrap flex items-center gap-2" onClick={() => setIsModalOpen(true)}>
            {t('stats.comparison.change_districts')}
          </button>
          <button 
            className="ui-button-primary !py-2.5 max-sm:!px-4 max-sm:text-sm whitespace-nowrap flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed" 
            onClick={() => setIsExportModalOpen(true)} 
            disabled={isDownloading || isLoadingData || displayDistricts.length === 0}
          >
            {isDownloading ? <Loader size="small" /> : <><FaFilePdf /> {t('stats.comparison.export_pdf')}</>}
          </button>
        </div>
      </div>
      
      {selectedDistricts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 py-12 sm:p-16 bg-surface dark:bg-white/5 rounded-xl border border-borderClient dark:border-white/10 border-dashed text-textSecondary text-center">
          <EmptyStateIcon icon={FaBalanceScale} />
          <h3 className="m-0 font-heading text-xl font-bold text-textMain">{t('stats.comparison.empty_title')}</h3>
          <p className="mt-2 mb-6 text-[0.95rem] max-w-[400px]">{t('stats.comparison.empty_text')}</p>
          <button className="ui-button-primary" onClick={() => setIsModalOpen(true)}>
            {t('stats.comparison.add_first')}
          </button>
        </div>
      ) : hasError ? (
        <div role="alert" className="flex flex-col items-center p-16 text-textSecondary text-center">
          <p className="m-0 mb-6">{t('stats.errors.unknown')}</p>
          <button className="ui-button-primary" onClick={() => { void refetch(); }}>{t('stats.actions.retry')}</button>
        </div>
      ) : isLoadingData ? (
         <div className="flex justify-center p-20"><Loader size="large" /></div>
      ) : (
         <ComparisonTable districts={displayDistricts} config={config} />
      )}

      <div style={{ position: 'fixed', top: 0, left: '-10000px', zIndex: -1 }}>
        <div id={PDF_CONTAINER_ID} style={{ width: '794px', background: 'white' }}>
           <PdfReportTemplate districts={displayDistricts} customData={exportData} config={config} />
        </div>
      </div>

      {isModalOpen && (
        <LocationSelectorModal 
          onClose={() => setIsModalOpen(false)} 
          onSubmit={handleSelect}
          includeDistrict={true}
          maxSelection={MAX_COMPARED_DISTRICTS}
        />
      )}

      <ExportSettingsModal 
         isOpen={isExportModalOpen}
         onClose={() => setIsExportModalOpen(false)}
         onConfirm={handleExportConfirm}
      />
    </div>
  );
}
