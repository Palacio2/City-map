import { useQuery } from '@tanstack/react-query';
import { fetchFiltersConfig, isFiltersConfig } from '@/shared/api/filtersConfigApi';
import { rememberAnswer, savedAnswer } from '@/shared/utils/savedAnswer';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

export const useFiltersConfig = () => {
  const { data: config = null, isLoading, error } = useQuery<DynamicDistrictConfig, Error>({
    queryKey: ['filtersConfig'],
    queryFn: ({ signal }) => rememberAnswer('filters', () => fetchFiltersConfig(signal))(),
    placeholderData: () => savedAnswer('filters', isFiltersConfig),
    staleTime: 60_000,
  });
  return { config, isLoading, error };
};
