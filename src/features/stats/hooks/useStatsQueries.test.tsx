import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';
import { fetchDistrictsWithFilters } from '@/shared/api/districtsApi';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { fetchDashboardData, type DashboardData } from '../api/statsApi';
import { usePopularDistricts } from './usePopularDistricts';
import { useStatsData } from './useStatsData';

const config = vi.hoisted(() => ({}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/shared/api/districtsApi', () => ({ fetchDistrictsWithFilters: vi.fn() }));
vi.mock('@/shared/hooks/useFiltersConfig', () => ({ useFiltersConfig: () => ({ config, error: null }) }));
vi.mock('@/features/subscription/context/SubscriptionContext', () => ({ useSubscription: () => ({ isFree: false, isRealtor: true }) }));
vi.mock('../api/statsApi', () => ({ fetchDashboardData: vi.fn() }));

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 5 * 60 * 1000 } } });
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const dashboard = (saved: number) => ({
  stats: { saved_districts_count: saved }, weeklyActivity: [], popularDistricts: [], trackedDistricts: [],
}) as unknown as DashboardData;

it('refreshes the counters when the statistics page is opened again', async () => {
  vi.mocked(fetchDashboardData).mockResolvedValueOnce(dashboard(1)).mockResolvedValueOnce(dashboard(2));
  const wrapper = createWrapper();
  const first = renderHook(() => useStatsData(true, true), { wrapper });
  await waitFor(() => expect(first.result.current.stats?.savedDistricts).toBe(1));
  first.unmount();
  const second = renderHook(() => useStatsData(true, true), { wrapper });
  await waitFor(() => expect(second.result.current.stats?.savedDistricts).toBe(2));
});

it('reports a failed popular districts request instead of an empty city', async () => {
  localStorage.setItem(STORAGE_KEYS.SELECTED_LOCATION, JSON.stringify({ country: 'Country', city: 'City' }));
  vi.mocked(fetchDistrictsWithFilters).mockRejectedValue(new Error('Unavailable'));
  const { result } = renderHook(usePopularDistricts, { wrapper: createWrapper() });
  await waitFor(() => expect(result.current.hasError).toBe(true));
  expect(result.current.isLoading).toBe(false);
  localStorage.clear();
});
