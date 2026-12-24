import { useCallback, useMemo, useState } from 'react';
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

  const visibleCategories = useMemo(() => Object.values(config ?? {}).filter(({ key }) =>
    (!isFree || FREE_ALLOWED_CATEGORIES.has(key)) && (!allowedCategories || allowedCategories.includes(key))
  ), [config, isFree, allowedCategories]);

  const updateFilters = useCallback<FilterChangeHandler>((section, newSectionData) => {
    const updated = {
      ...selectedFilters,
      [section]: { ...selectedFilters[section], ...newSectionData }
    };
    const newCount = countActiveFilters(updated);
    // Over the free limit an extra filter is refused with an explanation; removing one always works.
    const isRefused = isFree && newCount > FREE_LIMITS.filters && newCount >= activeCount;
    setIsLimitReached(isRefused);
    if (isRefused) return;
    onFiltersChange(updated);
  }, [selectedFilters, activeCount, onFiltersChange, isFree]);

  const clearFilters = useCallback(() => {
    setIsLimitReached(false);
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
