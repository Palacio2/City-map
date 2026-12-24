import { useId } from 'react';
import ReactDOM from 'react-dom';
import { useTranslation } from 'react-i18next';
import { FaTimes, FaMapMarkerAlt, FaGlobe, FaCity } from 'react-icons/fa';
import { useDialog } from '@/shared/hooks/useDialog';
import { CustomSelect } from '@/shared/ui/CustomSelect';
import { useLocationSelector } from '../../hooks/useLocationSelector';
import type { LocationSelectorModalProps } from '../../types/locationSelector';
import DistrictPicker from './DistrictPicker';

export default function LocationSelectorModal(props: LocationSelectorModalProps) {
  const { includeDistrict = false } = props;
  const { t } = useTranslation('db');
  const {
    selectedCountry, selectedCity, selectedDistricts, availableDistricts, countryOptions, cityOptions,
    loading, error, optionsError, isClosing, isFormValid,
    handleCountryChange, handleCityChange, addDistrict, removeDistrict, handleSubmit, handleClose,
  } = useLocationSelector(props);

  const id = useId();
  const dialogRef = useDialog<HTMLDivElement>(!isClosing, handleClose);

  const modalContent = (
    <div className={`fixed inset-0 bg-black/75 flex items-end sm:items-center justify-center z-[9999] backdrop-blur-xs p-0 sm:p-4 ${isClosing ? 'animate-fade-out-custom' : 'animate-fadeIn'}`} onClick={handleClose}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} className={`bg-body w-full max-w-[500px] max-h-[90vh] sm:max-h-[85vh] flex flex-col relative shadow-[0_-10px_40px_rgba(0,0,0,0.3)] sm:shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-borderClient overflow-hidden rounded-t-[32px] sm:rounded-2xl ${isClosing ? 'animate-slide-down-sheet sm:animate-widget-desktop-exit' : 'animate-slide-up-sheet sm:animate-widget-desktop-enter'}`} onClick={e => e.stopPropagation()}>
        <button type="button" className="absolute top-4 right-4 bg-transparent border-none w-9 h-9 rounded-full flex items-center justify-center cursor-pointer text-textSecondary transition-colors z-10 hover:bg-danger/10 hover:text-danger" aria-label={t('common.close')} onClick={handleClose}><FaTimes /></button>
        
        <div className="pt-8 px-6 pb-5 text-center border-b border-borderClient bg-surface shrink-0 relative">
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-borderClient/80 rounded-full sm:hidden" />
          <div className="w-[60px] h-[60px] bg-hover border border-borderClient rounded-2xl flex items-center justify-center mx-auto mb-4 text-accent text-[26px] shadow-xs">
            <FaMapMarkerAlt />
          </div>
          <h3 id={`${id}-title`} className="text-[1.5rem] font-heading font-bold text-textMain m-0 mb-2">{includeDistrict ? t('stats.modals.select_location.title_add') : t('stats.modals.select_location.title_select')}</h3>
          <p className="text-textSecondary m-0 text-[0.95rem] leading-relaxed">
            {includeDistrict ? t('stats.modals.select_location.subtitle_add') : t('stats.modals.select_location.subtitle_select')}
          </p>
        </div>

        {error ? <div className="p-6 text-center text-danger font-medium">{error}</div> : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 custom-scrollbar">
            <div className="flex flex-col gap-2">
              <span id={`${id}-country`} className="text-[0.85rem] font-bold uppercase tracking-widest text-textSecondary flex items-center gap-2">
                <FaGlobe className="text-accent"/> {t('stats.labels.country')}
              </span>
              <div className="relative w-full">
                <CustomSelect
                  labelId={`${id}-country`}
                  value={selectedCountry}
                  onChange={handleCountryChange}
                  options={countryOptions}
                  disabled={loading.countries}
                  className="w-full"
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <span id={`${id}-city`} className="text-[0.85rem] font-bold uppercase tracking-widest text-textSecondary flex items-center gap-2">
                <FaCity className="text-accent"/> {t('stats.labels.city')}
              </span>
              <div className="relative w-full">
                <CustomSelect
                  labelId={`${id}-city`}
                  value={selectedCity}
                  onChange={handleCityChange}
                  options={cityOptions}
                  disabled={!selectedCountry || loading.cities}
                  className="w-full"
                />
              </div>
            </div>
            
            {includeDistrict && (
              <DistrictPicker
                selectedCity={selectedCity}
                isLoading={loading.districts}
                hasError={!!optionsError}
                availableDistricts={availableDistricts}
                selectedDistricts={selectedDistricts}
                onAdd={addDistrict}
                onRemove={removeDistrict}
              />
            )}

            {optionsError && <div role="alert" className="text-center text-danger font-medium">{optionsError}</div>}

            <button type="submit" className="mt-auto w-full bg-textMain text-surface border-none py-3.5 rounded-lg font-heading font-semibold uppercase tracking-widest text-[0.95rem] cursor-pointer transition-all hover:not-disabled:bg-accent disabled:opacity-50 disabled:cursor-not-allowed" disabled={!isFormValid || loading.cities || loading.districts}>
              {includeDistrict 
                ? `${t('stats.actions.add_selected')} (+${selectedDistricts.length})` 
                : t('stats.actions.show_popular')}
            </button>
          </form>
        )}
      </div>
    </div>
  );

  return ReactDOM.createPortal(modalContent, document.body);
}
