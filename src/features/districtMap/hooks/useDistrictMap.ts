import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { useDistrictsQuery } from './useDistrictsQuery';
import { FREE_LIMITS } from '@shared/planRules';
import { STORAGE_KEYS } from '@/shared/config/constants';
import type { Filters } from '@/features/filters/types';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { allowedFilters, readFilters, readPage, writeFilters } from '../utils/mapAddress';

const NO_DISTRICTS: TransformedDistrict[] = [];
/** Marks a history entry added by opening a district here, so that closing it can step back. */
const OPENED_HERE = { districtOpenedHere: true };

/** The address holds the open district, the filters and the page: "Back", a reload and a shared link keep them. */
export const useDistrictMap = () => {
  const { country, city } = useParams<{ country: string; city: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isFree, isRealtor } = useSubscription();
  const { config } = useFiltersConfig();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const isClosing = useRef(false);

  useEffect(() => { isClosing.current = false; }, [location]);

  useEffect(() => {
    if (country && city) {
      try {
        localStorage.setItem(STORAGE_KEYS.SELECTED_LOCATION, JSON.stringify({ country, city }));
      } catch {
        // Ignore quota/private browsing errors
      }
    }
  }, [country, city]);

  const selectedFilters = useMemo(
    () => allowedFilters(readFilters(searchParams), config, { isFree, isRealtor }),
    [searchParams, config, isFree, isRealtor],
  );
  const { data: search, isLoading, error, refetch } = useDistrictsQuery(country, city, selectedFilters);
  const allDistricts = search?.districts ?? NO_DISTRICTS;

  const districtParam = searchParams.get('district');
  const selectedDistrict = useMemo(() => districtParam
    ? allDistricts.find(district => district.id === districtParam) ?? allDistricts.find(district => district.name === districtParam) ?? null
    : null, [allDistricts, districtParam]);

  const handleDistrictClick = useCallback((district: TransformedDistrict, categoryKey: string | null = null) => {
    const isNameUnique = allDistricts.filter(item => item.name === district.name).length === 1;
    setSelectedCategory(categoryKey);
    setSearchParams(params => {
      const next = new URLSearchParams(params);
      next.set('district', isNameUnique && district.name ? district.name : String(district.id));
      return next;
    }, { state: OPENED_HERE });
  }, [allDistricts, setSearchParams]);

  const openedHere = (location.state as Partial<typeof OPENED_HERE> | null)?.districtOpenedHere === true;
  const handleCloseModal = useCallback(() => {
    // Stepping back is not immediate: a second click must not leave the map.
    if (isClosing.current) return;
    isClosing.current = true;
    if (openedHere) {
      navigate(-1);
      return;
    }
    setSearchParams(params => {
      const next = new URLSearchParams(params);
      next.delete('district');
      return next;
    }, { replace: true });
  }, [openedHere, navigate, setSearchParams]);

  // A number is typed digit by digit, so filters do not add history entries.
  const handleFiltersChange = useCallback((filters: Filters) => {
    setSearchParams(params => writeFilters(params, filters), { replace: true });
  }, [setSearchParams]);

  const handlePageChange = useCallback((page: number) => {
    setSearchParams(params => {
      const next = new URLSearchParams(params);
      if (page > 1) next.set('page', String(page)); else next.delete('page');
      return next;
    });
  }, [setSearchParams]);

  const allowedCategories = useMemo(() => {
    if (!isFree || !config) return null;
    return Object.values(config)
      .filter(cat => !cat.isPremium)
      .map(cat => cat.key);
  }, [isFree, config]);

  const districtsToDisplay = useMemo(
    () => isFree ? allDistricts.slice(0, FREE_LIMITS.districts) : allDistricts,
    [allDistricts, isFree]
  );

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
    page: readPage(searchParams),
    isModalOpen: selectedDistrict !== null,
    selectedDistrict,
    selectedCategory,
    handleFiltersChange,
    handlePageChange,
    handleDistrictClick,
    handleCloseModal
  };
};
