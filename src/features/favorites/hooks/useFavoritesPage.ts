import { useState, useEffect, useMemo, useCallback } from 'react';
import { useFavorites } from '../context/useFavorites';
import { useFavoriteDistricts } from './useFavoriteDistricts';
import type { TransformedDistrict } from '@/shared/types/district.types';

const getColumnsCount = (width: number): number => {
  if (width >= 1280) return 4;
  if (width >= 1024) return 3;
  return 2;
};

export const useFavoritesPage = () => {
  const { toggleFavorite } = useFavorites();
  const { favorites, isLoading, hasError, reload } = useFavoriteDistricts();
  const [selectedDistrict, setSelectedDistrict] = useState<TransformedDistrict | null>(null);
  const [columns, setColumns] = useState(() => getColumnsCount(window.innerWidth));

  useEffect(() => {
    const handleResize = () => setColumns(getColumnsCount(window.innerWidth));
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleDistrictClick = useCallback((district: TransformedDistrict) => {
    setSelectedDistrict(district);
  }, []);

  const handleRemove = useCallback((id: string | number) => {
    // The list itself restores the district when the request fails.
    toggleFavorite(id).catch((err) => { console.error('Failed to remove favorite:', err); });
  }, [toggleFavorite]);

  const closeModal = useCallback(() => {
    setSelectedDistrict(null);
  }, []);

  const rows = useMemo(() => {
    const chunked: TransformedDistrict[][] = [];
    for (let i = 0; i < favorites.length; i += columns) {
      chunked.push(favorites.slice(i, i + columns));
    }
    return chunked;
  }, [favorites, columns]);

  return {
    favorites,
    isLoading,
    hasError,
    reload,
    rows,
    selectedDistrict,
    handleDistrictClick,
    handleRemove,
    closeModal,
  };
};
