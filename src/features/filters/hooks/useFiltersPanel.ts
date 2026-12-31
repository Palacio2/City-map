import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { GUEST_LIMITS } from '@shared/planRules';
import { countActiveFilters } from '../utils/filterLogic';
import type { FilterChangeHandler, FiltersPanelProps } from '../types';

const GUEST_CATEGORIES = new Set<string>(GUEST_LIMITS.categories);

export const useFiltersPanel = ({ onFiltersChange, selectedFilters, allowedCategories = null }: FiltersPanelProps) => {
  const { isGuest, isRealtor, isLoading: isPlanLoading } = useSubscription();
  const { config, isLoading } = useFiltersConfig();
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const activeCount = countActiveFilters(selectedFilters);

  // The address is updated a moment later: a switch pressed right after typing a number must not undo the number.
  const latestFilters = useRef(selectedFilters);
  useEffect(() => { latestFilters.current = selectedFilters; }, [selectedFilters]);

  const visibleCategories = useMemo(() => Object.values(config ?? {}).filter(({ key }) =>
    (!isGuest || GUEST_CATEGORIES.has(key)) && (!allowedCategories || allowedCategories.includes(key))
  ), [config, isGuest, allowedCategories]);

  const updateFilters = useCallback<FilterChangeHandler>((section, newSectionData) => {
    const current = latestFilters.current;
    const updated = {
      ...current,
      [section]: { ...current[section], ...newSectionData }
    };
    const newCount = countActiveFilters(updated);
    // Over the limit for guests an extra filter is refused with an explanation; removing one always works.
    const isRefused = isGuest && newCount > GUEST_LIMITS.filters && newCount >= countActiveFilters(current);
    setIsLimitReached(isRefused);
    if (isRefused) return;
    latestFilters.current = updated;
    onFiltersChange(updated);
  }, [onFiltersChange, isGuest]);

  const clearFilters = useCallback(() => {
    setIsLimitReached(false);
    latestFilters.current = {};
    onFiltersChange({});
  }, [onFiltersChange]);

  return {
    isGuest,
    isRealtor,
    isLoading: isLoading || isPlanLoading,
    activeCount,
    isLimitReached: isLimitReached && isGuest,
    visibleCategories,
    isMobileOpen,
    setIsMobileOpen,
    updateFilters,
    clearFilters,
  };
};
