import { useTranslation } from 'react-i18next';
import { FiBriefcase, FiDownload, FiMap } from 'react-icons/fi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useFavorites } from '@/features/favorites/context/useFavorites';
import { useFormat } from '@/shared/hooks/useFormat';
import type { HeaderSectionProps } from '../types';
import { CloseButton } from './CloseButton';
import { CommentButton } from './CommentButton';
import { DistrictMosaic } from '@/shared/ui/DistrictMosaic';
import { DistrictPhoto } from '@/shared/ui/DistrictPhoto';
import { PhotoCredit } from '@/shared/ui/PhotoCredit';
import { FavoriteButton } from './FavoriteButton';
import { HeaderQuickStats } from './HeaderQuickStats';

const ACTION_BUTTON_CLASSES = 'bg-black/30 backdrop-blur-[var(--glass-blur)] border border-white/20 w-10 h-10 md:w-[44px] md:h-[44px] rounded-full flex items-center justify-center text-white cursor-pointer transition-all duration-300 ease-out shrink-0 p-0 shadow-xs hover:bg-black/50 hover:border-accent hover:text-accent hover:-translate-y-0.5 hover:shadow-md [&>svg]:w-4 [&>svg]:h-4 md:[&>svg]:w-5 md:[&>svg]:h-5 [&>svg]:drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]';

export const HeaderSection = ({
  district,
  onClose,
  isRealtor,
  onDownloadPdf,
  onBrandedPdf,
  isDownloading,
  isGuest,
  onOpenMap,
  onOpenComments
}: HeaderSectionProps) => {
  const { t } = useTranslation('db');
  const { formatDate } = useFormat();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { id, name, photo_url, filterData } = district;
  const formattedDate = formatDate(district.updated_at, { day: '2-digit', month: '2-digit', year: 'numeric' });

  const handleHeartClick = async () => {
    if (!id) return;
    try {
      await toggleFavorite(id);
    } catch (err) {
      // The provider has already rolled the optimistic change back.
      console.error('Failed to toggle favorite', err);
    }
  };

  return (
    <>
      <div className={`relative ${photo_url ? 'h-[200px] sm:h-[260px] md:h-[min(380px,42dvh)]' : 'min-h-[160px] md:min-h-[240px]'} bg-[#0d1420] shrink-0 overflow-hidden flex flex-col rounded-t-3xl md:rounded-t-[var(--ui-radius-lg)]`}>
         {!photo_url && <DistrictMosaic seed={name} className="absolute inset-0 w-full h-full text-white/[0.07]" />}
         {photo_url && (
           <div className="absolute inset-0 z-0">
              <DistrictPhoto name={name} url={photo_url} isPriority isDark className="animate-slowZoom" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 via-30% to-black/95 to-100%" />
           </div>
         )}
        <div className="relative z-10 flex-1 p-4 pt-4 md:p-8 md:pt-[max(2rem,env(safe-area-inset-top))] flex flex-col text-white justify-between">
          <div className="flex justify-between items-start w-full">
            <div className="hidden md:inline-flex items-center gap-2 bg-black/50 backdrop-blur-md px-3.5 py-1.5 rounded-full font-body text-[0.75rem] font-medium text-white/90 border border-white/20 shadow-xs">
              <span className="w-1.5 h-1.5 bg-success rounded-full shadow-[0_0_8px_var(--success-color)]" />
              {t('district.status.updated_label')}: {formattedDate}
            </div>
            <div className="md:hidden" />
            <div className="flex gap-2 flex-nowrap">
              <button
                type="button"
                className={ACTION_BUTTON_CLASSES}
                onClick={onOpenMap}
                title={t('district.actions.view_map')}
              >
                <FiMap />
              </button>
              {!isGuest && (
                <>
                  <button
                    type="button"
                    className={ACTION_BUTTON_CLASSES}
                    onClick={onDownloadPdf}
                    disabled={isDownloading}
                    title={t('district.actions.download_pdf')}
                  >
                    {isDownloading ? <AiOutlineLoading3Quarters className="animate-spin text-[16px] md:text-xl" /> : <FiDownload />}
                  </button>
                  {isRealtor && (
                    <button
                      type="button"
                      className={ACTION_BUTTON_CLASSES}
                      onClick={onBrandedPdf}
                      disabled={isDownloading}
                      title={t('district.actions.branded_pdf')}
                    >
                      <FiBriefcase />
                    </button>
                  )}
                  <FavoriteButton
                    isFavorite={id ? isFavorite(String(id)) : false}
                    onToggle={handleHeartClick}
                  />
                  <CommentButton onClick={onOpenComments} />
                </>
              )}
              <CloseButton onClose={onClose} />
            </div>
          </div>
          <div className="flex flex-col gap-2 md:gap-4 mt-auto">
            <div>
              <h2 id="district-modal-title" className="font-heading text-[1.75rem] md:text-[3rem] font-semibold m-0 leading-tight tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                {name}
              </h2>
              {photo_url && <PhotoCredit credit={district.photo_credit} className="mt-1 text-white/75" />}
              {formattedDate && (
                <div className="md:hidden mt-1.5 inline-flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-full font-body text-xs text-white/80 border border-white/10">
                  <span className="w-1.5 h-1.5 bg-success rounded-full" />
                  {t('district.status.updated_label')} {formattedDate}
                </div>
              )}
            </div>
            {isRealtor && filterData?.general && (
              <HeaderQuickStats general={filterData.general} country={district.country} isPopulationEstimated={district.populationEstimated} />
            )}
          </div>
        </div>
      </div>
    </>
  );
};
