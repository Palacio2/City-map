import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { useStorageState } from '@/shared/hooks/useStorageState';
import { adminDashboardApi } from '../api/adminDashboardApi';

export const useDashboard = () => {
  const [chartDays, setChartDays] = useStorageState<number>(STORAGE_KEYS.ADMIN_CHART_DAYS, 7, 'localStorage');

  const { data, isLoading: loading, refetch } = useQuery({
    queryKey: ['adminDashboardStats', chartDays],
    queryFn: () => adminDashboardApi.getStats(chartDays),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData
  });

  const stats = data?.stats || null;
  const chartData = data?.chartData || [];

  return {
    stats,
    chartData,
    loading,
    reload: () => { void refetch(); },
    chartDays,
    setChartDays
  };
};
