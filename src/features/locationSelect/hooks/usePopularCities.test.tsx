import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { fetchPopularCities } from '../api/cityCountryApi';
import { usePopularCities } from './usePopularCities';

vi.mock('../api/cityCountryApi', () => ({ fetchPopularCities: vi.fn() }));

it('retries on the next visit instead of caching a failure as an empty list', async () => {
  const cities = [{ id: 'PL_Kraków', city: 'Kraków', country: 'Poland' }];
  vi.mocked(fetchPopularCities).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(cities);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const first = renderHook(() => usePopularCities('Poland'), { wrapper });
  await waitFor(() => expect(first.result.current.isLoadingPopular).toBe(false));
  expect(first.result.current.popularCities).toEqual([]);
  first.unmount();
  const second = renderHook(() => usePopularCities('Poland'), { wrapper });
  await waitFor(() => expect(second.result.current.popularCities).toEqual(cities));
});
