import { useTranslation } from 'react-i18next';
import { FaMap, FaTimes } from 'react-icons/fa';
import type { DistrictData } from '@/shared/types/district.types';
import Loader from '@/shared/ui/Loader';
import type { DistrictSelection } from '../../types/locationSelector';

interface DistrictPickerProps {
  readonly selectedCity: string;
  readonly isLoading: boolean;
  readonly hasError: boolean;
  readonly availableDistricts: DistrictData[];
  readonly selectedDistricts: DistrictSelection[];
  readonly onAdd: (district: DistrictData) => void;
  readonly onRemove: (district: DistrictSelection) => void;
}

export default function DistrictPicker({
  selectedCity, isLoading, hasError, availableDistricts, selectedDistricts, onAdd, onRemove,
}: DistrictPickerProps) {
  const { t } = useTranslation('db');

  return (
    <>
        <div className="flex flex-col gap-2">
          <label className="text-[0.85rem] font-bold uppercase tracking-widest text-textSecondary flex items-center gap-2">
            <FaMap className="text-accent"/> {t('stats.labels.districts')}
          </label>
          
          {!selectedCity ? (
              <div className="text-center py-6 text-textSecondary text-[0.95rem] bg-hover rounded-lg border border-dashed border-borderClient">{t('stats.status.select_city_first')}</div>
          ) : isLoading ? (
              <div className="text-center py-6 text-textSecondary text-[0.95rem] bg-hover rounded-lg border border-dashed border-borderClient flex justify-center"><Loader size="small" /></div>
          ) : hasError ? null : availableDistricts.length === 0 ? (
              <div className="text-center py-6 text-textSecondary text-[0.95rem] bg-hover rounded-lg border border-dashed border-borderClient">{t('stats.status.all_added')}</div>
          ) : (
              <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto p-1 custom-scrollbar">
                {availableDistricts.map((d) => (
                  <button type="button" key={d.id || d.name} className="px-3.5 py-2 rounded-full border border-borderClient bg-surface text-textMain text-[0.9rem] cursor-pointer transition-all hover:border-accent hover:text-accent hover:bg-hover" onClick={() => onAdd(d)}>
                      {d.name}
                  </button>
                ))}
              </div>
          )}
        </div>

        {selectedDistricts.length > 0 && (
            <div className="border-t border-dashed border-borderClient pt-4 mt-2">
                <h4 className="text-[0.8rem] uppercase text-textSecondary m-0 mb-3 font-bold">{t('stats.labels.selected_count')} ({selectedDistricts.length})</h4>
                <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto custom-scrollbar">
                    {selectedDistricts.map((d) => (
                        <div key={d.id || `${d.country}-${d.city}-${d.name}`} className="flex items-center gap-2 bg-accent/10 text-accent py-1.5 px-3 rounded-md text-[0.85rem] font-semibold border border-accent/30">
                            <span>{d.name} <small className="text-textSecondary font-normal">({d.city})</small></span>
                            <button type="button" className="bg-transparent border-none text-accent cursor-pointer p-1 flex items-center rounded-sm transition-colors hover:bg-danger hover:text-onAccent" aria-label={`${t('stats.actions.remove')}: ${d.name}`} onClick={() => onRemove(d)}>
                                <FaTimes />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </>
  );
}
