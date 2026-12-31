import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchDistrictsByIds } from '@/shared/api/districtsApi';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { usePdfExport } from '@/shared/hooks/usePdfExport';
import { useStorageState } from '@/shared/hooks/useStorageState';
import { transformDistrictsForDisplay } from '@/shared/utils/dataTransformers';
import { type TransformedDistrict } from '@/shared/types/district.types';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { registerComparisonEvent } from '@/shared/api/activityApi';
import type { ExportCustomData } from '@/features/reportBrand/types';
import type { DistrictSelection } from '../types/locationSelector';

export const PDF_CONTAINER_ID = 'pdf-export-container';

export function useDistrictComparison() {
  const { isDownloading, downloadPdf } = usePdfExport('comparison_report');
  const { config, error: configError } = useFiltersConfig();
  const { isGuest, isRealtor } = useSubscription();
  const [stored, setSelectedDistricts] = useStorageState<DistrictSelection[]>(STORAGE_KEYS.COMPARISON_DISTRICTS, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportData, setExportData] = useState<ExportCustomData | null>(null);

  const selectedDistricts = useMemo(() => Array.isArray(stored) ? stored : [], [stored]);
  const ids = useMemo(
    () => selectedDistricts.map(d => d.id).filter((id): id is string | number => id !== undefined),
    [selectedDistricts],
  );

  const { data: rawDistricts, isLoading, error, refetch } = useQuery({
    queryKey: ['comparisonDistricts', ids, isGuest, isRealtor],
    queryFn: () => fetchDistrictsByIds(ids),
    enabled: ids.length > 0,
  });

  const displayDistricts = useMemo(() => {
    if (!rawDistricts || !config) return [];
    const transformed = transformDistrictsForDisplay(rawDistricts, config, { isGuest, isRealtor });
    return ids.map(id => transformed.find(d => d.id === id)).filter((d): d is TransformedDistrict => d !== undefined);
  }, [rawDistricts, config, isGuest, isRealtor, ids]);

  const registeredKey = useRef('');
  useEffect(() => {
    // Refreshed configuration re-creates the list; count each comparison once.
    const key = displayDistricts.length > 1 ? displayDistricts.map(d => d.id).join() : '';
    if (key && key !== registeredKey.current) void registerComparisonEvent(displayDistricts);
    registeredKey.current = key;
  }, [displayDistricts]);

  const handleSelect = (selections: DistrictSelection[]) => {
    setSelectedDistricts(selections);
    setIsModalOpen(false);
  };

  const handleExportConfirm = (data: ExportCustomData) => {
    setExportData(data);
    setIsExportModalOpen(false);
    // Let the hidden report render its new content before it is captured.
    setTimeout(() => { void downloadPdf(PDF_CONTAINER_ID); }, 500);
  };

  const hasError = (!!error && !rawDistricts) || (!config && !!configError);

  return {
    config, selectedDistricts, displayDistricts, exportData, isDownloading,
    hasError,
    isLoadingData: !hasError && (isLoading || !config),
    refetch,
    isModalOpen, setIsModalOpen,
    isExportModalOpen, setIsExportModalOpen,
    handleSelect, handleExportConfirm,
    clearSelection: () => setSelectedDistricts([]),
  };
}
