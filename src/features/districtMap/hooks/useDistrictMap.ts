import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSubscription } from '@/features/subscription/context/SubscriptionContext';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { useDistrictsQuery } from './useDistrictsQuery';
import { FEATURES_CONFIG } from '@/shared/config/features';
import { STORAGE_KEYS } from '@/shared/config/constants';
import type { Filters } from '@/features/filters/types';
import type { TransformedDistrict } from '@/shared/utils/dataTransformers';

const NO_DISTRICTS: TransformedDistrict[] = [];

export const useDistrictMap = () => {
  const { country, city } = useParams<{ country: string; city: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isFree } = useSubscription();
  const { config } = useFiltersConfig();

  const [selectedFilters, setSelectedFilters] = useState<Filters>({});
  const [selectedDistrict, setSelectedDistrict] = useState<TransformedDistrict | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const modalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelModalReset = useCallback(() => {
    if (modalTimerRef.current) clearTimeout(modalTimerRef.current);
    modalTimerRef.current = null;
  }, []);

  useEffect(() => cancelModalReset, [cancelModalReset]);

  // The page stays mounted when only the route params change, so a district of the
  // previous city must not remain open. Runs before the ?district= effect below.
  useEffect(() => {
    cancelModalReset();
    setIsModalOpen(false);
    setSelectedDistrict(null);
    setSelectedCategory(null);
  }, [country, city, cancelModalReset]);

  useEffect(() => {
    if (country && city) {
      try {
        localStorage.setItem(STORAGE_KEYS.SELECTED_LOCATION, JSON.stringify({ country, city }));
      } catch {
        // Ignore quota/private browsing errors
      }
    }
  }, [country, city]);

  const { data: search, isLoading, error, refetch } = useDistrictsQuery(country, city, selectedFilters);
  const allDistricts = search?.districts ?? NO_DISTRICTS;

  const handleDistrictClick = useCallback((district: TransformedDistrict, categoryKey: string | null = null) => {
    // Reopening during the close animation must not be wiped by the pending reset.
    cancelModalReset();
    setSelectedDistrict(district);
    setSelectedCategory(categoryKey);
    setIsModalOpen(true);
  }, [cancelModalReset]);

  useEffect(() => {
    const districtFromUrl = searchParams.get('district');
    if (districtFromUrl && allDistricts.length > 0) {
      const found = allDistricts.find(d => d.name === districtFromUrl);
      if (found) {
        handleDistrictClick(found);
        // Clear param so it doesn't reopen if modal is manually closed
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('district');
        setSearchParams(newParams, { replace: true });
      }
    }
  }, [searchParams, allDistricts, setSearchParams, handleDistrictClick]);

  const allowedCategories = useMemo(() => {
    if (!isFree || !config) return null;
    return Object.values(config)
      .filter(cat => !cat.isPremium)
      .map(cat => cat.key);
  }, [isFree, config]);

  const districtsToDisplay = useMemo(
    () => isFree ? allDistricts.slice(0, FEATURES_CONFIG.FREE_DISTRICTS_LIMIT) : allDistricts,
    [allDistricts, isFree]
  );

  // Remounting the list resets its pagination.
  const listKey = `dist-list-${country}-${city}-${districtsToDisplay.length}-${JSON.stringify(selectedFilters)}`;

  const handleCloseModal = useCallback(() => {
    cancelModalReset();
    setIsModalOpen(false);
    modalTimerRef.current = setTimeout(() => {
      setSelectedDistrict(null);
      setSelectedCategory(null);
    }, 300);
  }, [cancelModalReset]);

  return {
    country,
    city,
    isLoading,
    error,
    refetch,
    districtsToDisplay,
    totalCount: search?.total ?? 0,
    originalTotal: search?.originalTotal ?? 0,
    selectedFilters,
    allowedCategories,
    listKey,
    isModalOpen,
    selectedDistrict,
    selectedCategory,
    handleFiltersChange: setSelectedFilters,
    handleDistrictClick,
    handleCloseModal
  };
};
