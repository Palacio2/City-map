import { useCallback, useMemo, useState } from 'react';
import { useSubscription } from '@/features/subscription/context/SubscriptionContext';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { FEATURES_CONFIG } from '@/shared/config/features';
import { countActiveFilters } from '../utils/filterLogic';
import type { FilterChangeHandler, FiltersPanelProps } from '../types';

const FREE_ALLOWED_CATEGORIES = new Set<string>(FEATURES_CONFIG.FREE_ALLOWED_CATEGORIES);

export const useFiltersPanel = ({ onFiltersChange, selectedFilters, allowedCategories = null }: FiltersPanelProps) => {
  const { isFree, isRealtor } = useSubscription();
  const { config, isLoading } = useFiltersConfig();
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
    // Over the free limit an extra filter is silently ignored, but removing one always works.
    if (isFree && newCount > FEATURES_CONFIG.FREE_FILTERS_LIMIT && newCount >= activeCount) return;
    onFiltersChange(updated);
  }, [selectedFilters, activeCount, onFiltersChange, isFree]);

  const clearFilters = useCallback(() => onFiltersChange({}), [onFiltersChange]);

  return {
    isFree,
    isRealtor,
    isLoading,
    activeCount,
    visibleCategories,
    isMobileOpen,
    setIsMobileOpen,
    updateFilters,
    clearFilters,
  };
};
