import { useQuery } from '@tanstack/react-query';
import { fetchFiltersConfig, isFiltersConfig } from '@/shared/api/filtersConfigApi';
import { applyFieldNames } from '@/shared/i18n/fieldNames';
import { rememberAnswer, savedAnswer } from '@/shared/utils/savedAnswer';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

export const useFiltersConfig = () => {
  const { data: config = null, isLoading, error } = useQuery<DynamicDistrictConfig, Error>({
    queryKey: ['filtersConfig'],
    queryFn: ({ signal }) => rememberAnswer('filters', async () => applyFieldNames(await fetchFiltersConfig(signal)))(),
    placeholderData: () => { const saved = savedAnswer('filters', isFiltersConfig); return saved && applyFieldNames(saved); },
    staleTime: 60_000,
  });
  return { config, isLoading, error };
};
