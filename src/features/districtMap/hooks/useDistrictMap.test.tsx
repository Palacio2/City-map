import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import { useDistrictMap } from './useDistrictMap';

const makeConfig = (isPremiumField: boolean): DynamicDistrictConfig => ({
  education: {
    key: 'education', labelKey: '', icon: '', isPremium: false, ratingDbKey: 'education_rating',
    fields: [
      { key: 'schools_count', dbKey: 'schools_count', type: 'boolean' },
      { key: 'price', dbKey: 'price', type: 'price', isPremiumField },
    ],
  },
});
const fixture = vi.hoisted(() => ({
  search: vi.fn(),
  config: { config: null as unknown, error: null as Error | null },
}));
vi.mock('@/features/subscription/context/SubscriptionContext', () => ({ useSubscription: () => ({ isFree: true, isRealtor: false }) }));
vi.mock('@/shared/hooks/useFiltersConfig', () => ({ useFiltersConfig: () => fixture.config }));
vi.mock('@/shared/api/districtsApi', () => ({ fetchDistrictSearch: fixture.search }));

beforeEach(() => {
  fixture.config = { config: makeConfig(false), error: null };
  fixture.search.mockReset().mockImplementation(async (_country: string, city: string) => ({
    districts: [1, 2].map(n => ({ id: `${city}-${n}`, name: `${city} ${n}`, filterData: { schools_count: 2, price: 9 } })),
    total: 2, originalTotal: 2,
  }));
});
afterEach(() => { vi.useRealTimers(); });

function setup(path = '/map/UA/Kyiv') {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="map/:country/:city" element={children} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return renderHook(() => ({ ...useDistrictMap(), navigate: useNavigate() }), { wrapper });
}

it('closes the district of the previous city when the city changes', async () => {
  const { result } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  act(() => result.current.handleDistrictClick(result.current.districtsToDisplay[0]));
  expect(result.current.isModalOpen).toBe(true);
  await act(async () => { await result.current.navigate('/map/UA/Lviv'); });
  expect(result.current.isModalOpen).toBe(false);
  expect(result.current.selectedDistrict).toBeNull();
});

it('still opens the district named in the URL', async () => {
  const { result } = setup('/map/UA/Kyiv?district=Kyiv%202');
  await waitFor(() => expect(result.current.isModalOpen).toBe(true));
  expect(result.current.selectedDistrict?.id).toBe('Kyiv-2');
});

it('keeps a district that was opened during the close animation', async () => {
  const { result } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  const [first, second] = result.current.districtsToDisplay;
  vi.useFakeTimers();
  act(() => result.current.handleDistrictClick(first));
  act(() => result.current.handleCloseModal());
  act(() => result.current.handleDistrictClick(second));
  act(() => { vi.advanceTimersByTime(1000); });
  expect(result.current.selectedDistrict?.id).toBe('Kyiv-2');
});

it('reports a failed filters config as an error, not as an empty city', () => {
  fixture.config = { config: null, error: new Error('config unavailable') };
  const { result } = setup();
  expect(result.current.isLoading).toBe(false);
  expect(result.current.error?.message).toBe('config unavailable');
});

it('is loading, not empty, while the filters config is loading', () => {
  fixture.config = { config: null, error: null };
  const { result } = setup();
  expect(result.current.isLoading).toBe(true);
});

it('re-applies changed field permissions to cached districts without a refetch', async () => {
  const { result, rerender } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  expect(result.current.districtsToDisplay[0].filterData.education).toHaveProperty('fields.price.value', 9);
  fixture.config = { config: makeConfig(true), error: null };
  rerender();
  expect(result.current.districtsToDisplay[0].filterData.education).not.toHaveProperty('fields.price');
  expect(fixture.search).toHaveBeenCalledTimes(1);
});

it('sends only active filters', async () => {
  const { result } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  act(() => result.current.handleFiltersChange({ education: { price: '0', schools_count: undefined } }));
  await waitFor(() => expect(fixture.search).toHaveBeenCalledTimes(2));
  expect(fixture.search.mock.calls[1][2]).toEqual({ price: '0' });
});
