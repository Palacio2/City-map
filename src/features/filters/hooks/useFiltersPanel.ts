import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { FREE_LIMITS } from '@shared/planRules';
import { countActiveFilters } from '../utils/filterLogic';
import type { FilterChangeHandler, FiltersPanelProps } from '../types';

const FREE_ALLOWED_CATEGORIES = new Set<string>(FREE_LIMITS.categories);

export const useFiltersPanel = ({ onFiltersChange, selectedFilters, allowedCategories = null }: FiltersPanelProps) => {
  const { isFree, isRealtor, isLoading: isPlanLoading } = useSubscription();
  const { config, isLoading } = useFiltersConfig();
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const activeCount = countActiveFilters(selectedFilters);

  // The address is updated a moment later: a switch pressed right after typing a number must not undo the number.
  const latestFilters = useRef(selectedFilters);
  useEffect(() => { latestFilters.current = selectedFilters; }, [selectedFilters]);

  const visibleCategories = useMemo(() => Object.values(config ?? {}).filter(({ key }) =>
    (!isFree || FREE_ALLOWED_CATEGORIES.has(key)) && (!allowedCategories || allowedCategories.includes(key))
  ), [config, isFree, allowedCategories]);

  const updateFilters = useCallback<FilterChangeHandler>((section, newSectionData) => {
    const current = latestFilters.current;
    const updated = {
      ...current,
      [section]: { ...current[section], ...newSectionData }
    };
    const newCount = countActiveFilters(updated);
    // Over the free limit an extra filter is refused with an explanation; removing one always works.
    const isRefused = isFree && newCount > FREE_LIMITS.filters && newCount >= countActiveFilters(current);
    setIsLimitReached(isRefused);
    if (isRefused) return;
    latestFilters.current = updated;
    onFiltersChange(updated);
  }, [onFiltersChange, isFree]);

  const clearFilters = useCallback(() => {
    setIsLimitReached(false);
    latestFilters.current = {};
    onFiltersChange({});
  }, [onFiltersChange]);

  return {
    isFree,
    isRealtor,
    isLoading: isLoading || isPlanLoading,
    activeCount,
    isLimitReached: isLimitReached && isFree,
    visibleCategories,
    isMobileOpen,
    setIsMobileOpen,
    updateFilters,
    clearFilters,
  };
};
