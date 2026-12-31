import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchDistrictsWithFilters } from '@/shared/api/districtsApi';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { useStorageState } from '@/shared/hooks/useStorageState';
import { transformDistrictsForDisplay } from '@/shared/utils/dataTransformers';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import type { SelectedLocation } from '../types/locationSelector';

const MAX_DISTRICTS = 4;
const isKnown = (name?: string) => !!name && name !== 'undefined';

export function usePopularDistricts() {
  const { config, error: configError } = useFiltersConfig();
  const { isGuest, isRealtor } = useSubscription();
  const [selectedLocation, setSelectedLocation] =
    useStorageState<SelectedLocation | null>(STORAGE_KEYS.SELECTED_LOCATION, null, 'localStorage');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const country = selectedLocation?.country ?? '';
  const city = selectedLocation?.city ?? '';

  const { data, isLoading, error } = useQuery({
    queryKey: ['popularDistricts', country, city, isGuest, isRealtor],
    queryFn: ({ signal }) => fetchDistrictsWithFilters(country, city, signal),
    enabled: isKnown(country) && isKnown(city),
  });

  const districts = useMemo(
    () => transformDistrictsForDisplay(data ?? [], config, { isGuest, isRealtor }).slice(0, MAX_DISTRICTS),
    [data, config, isGuest, isRealtor],
  );

  const handleLocationSubmit = (location: SelectedLocation) => {
    setSelectedLocation(location);
    setIsModalOpen(false);
  };

  const hasError = (!!error && !data) || (!!configError && !config);

  return {
    districts, selectedLocation, hasError,
    isLoading: !hasError && (isLoading || !config),
    isModalOpen, setIsModalOpen, handleLocationSubmit,
  };
}
