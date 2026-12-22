import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/context/AuthContext';
import { fetchTrackedDistrictsWithStats, removeTrackedDistrict, addTrackedDistrict } from '../api/trackedDistrictsApi';
import type { TrackedDistrict } from '../types';
import type { DistrictSelection } from '../types/locationSelector';

const ITEMS_PER_PAGE = 3;

export function useTrackedDistricts(initialDistricts?: TrackedDistrict[]) {
  const { t } = useTranslation('db');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ['trackedDistricts', user?.id];
  const { data: trackedItems = [], isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: fetchTrackedDistrictsWithStats,
    enabled: !!user,
    initialData: initialDistricts?.length ? initialDistricts : undefined,
    initialDataUpdatedAt: 0,
  });
  const [currentPage, setCurrentPage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [districtToDelete, setDistrictToDelete] = useState<string | null>(null);

  const totalPages = Math.ceil(trackedItems.length / ITEMS_PER_PAGE);
  useEffect(() => {
    setCurrentPage(page => Math.min(page, Math.max(0, totalPages - 1)));
  }, [totalPages]);

  const confirmDelete = async () => {
    if (!districtToDelete) return;
    try {
      await removeTrackedDistrict(districtToDelete);
      queryClient.setQueryData<TrackedDistrict[]>(queryKey, items => items?.filter(item => item.id !== districtToDelete));
    } catch {
      alert(t('stats.errors.delete_failed'));
    } finally {
      setDistrictToDelete(null);
    }
  };

  const handleAddSubmit = async (districts: DistrictSelection[]) => {
    setIsAdding(true);
    const results = await Promise.allSettled(districts.map(d =>
      addTrackedDistrict({ country: d.country, city: d.city, district: d.name, districtId: String(d.id || '') })
    ));
    // Some districts may have been saved even when another one failed.
    await refetch();
    // The selector has already animated out; leaving it mounted would block the page.
    setIsModalOpen(false);
    setIsAdding(false);
    const failed = results.filter(result => result.status === 'rejected');
    if (failed.length > 0) {
      console.error('Failed to track districts:', failed);
      alert(t('stats.errors.add_failed'));
    }
  };

  const startIndex = currentPage * ITEMS_PER_PAGE;

  return {
    trackedItems,
    visibleItems: trackedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    isLoading, hasError: isError && trackedItems.length === 0, refetch,
    currentPage, totalPages, setCurrentPage,
    isModalOpen, setIsModalOpen, isAdding, handleAddSubmit,
    districtToDelete, setDistrictToDelete, confirmDelete,
  };
}
