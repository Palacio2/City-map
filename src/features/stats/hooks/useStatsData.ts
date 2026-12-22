import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { fetchDashboardData } from '../api/statsApi';
import { parseFavoriteDistrict } from '../utils/statsData';

export function useStatsData(isPremium: boolean, isRealtor: boolean) {
  const { t } = useTranslation('db');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['userStatsDashboard'],
    queryFn: fetchDashboardData,
    enabled: isPremium,
    // Views, favourites and comparisons on other pages change these counters.
    staleTime: 0,
    select: ({ stats, weeklyActivity, trackedDistricts }) => ({
      stats: stats && {
        lastActive: stats.last_active,
        favoriteDistrict: parseFavoriteDistrict(stats.favorite_district),
        viewedDistricts: stats.viewed_districts_count ?? 0,
        totalTime: stats.total_time_seconds ?? 0,
        savedDistricts: stats.saved_districts_count ?? 0,
        comparisons: stats.comparison_count ?? 0,
      },
      weeklyActivity,
      trackedDistricts: isRealtor ? trackedDistricts : [],
    }),
  });

  return {
    stats: data?.stats ?? null,
    weeklyActivity: data?.weeklyActivity ?? [],
    trackedDistricts: data?.trackedDistricts ?? [],
    loading: isLoading,
    // A failed background refresh keeps the last loaded statistics on screen.
    error: error && !data ? error.message || t('stats.errors.unknown') : null,
    reload: refetch,
  };
}
