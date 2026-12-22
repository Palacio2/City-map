import { useQuery } from '@tanstack/react-query';
import { fetchFiltersConfig } from '@/shared/api/filtersConfigApi';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

export const useFiltersConfig = () => {
  const { data: config = null, isLoading, error } = useQuery<DynamicDistrictConfig, Error>({
    queryKey: ['filtersConfig'],
    queryFn: ({ signal }) => fetchFiltersConfig(signal),
    staleTime: 60_000,
  });
  return { config, isLoading, error };
};
