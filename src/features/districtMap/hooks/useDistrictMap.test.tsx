import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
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
  access: { isFree: true, isRealtor: false },
  config: { config: null as unknown, error: null as Error | null },
}));
vi.mock('@/features/subscription/context/useSubscription', () => ({ useSubscription: () => fixture.access }));
vi.mock('@/shared/hooks/useFiltersConfig', () => ({ useFiltersConfig: () => fixture.config }));
vi.mock('@/shared/api/districtsApi', () => ({ fetchDistrictSearch: fixture.search }));

beforeEach(() => {
  fixture.access = { isFree: true, isRealtor: false };
  fixture.config = { config: makeConfig(false), error: null };
  fixture.search.mockReset().mockImplementation(async (_country: string, city: string) => ({
    districts: [1, 2].map(n => ({ id: `${city}-${n}`, name: `${city} ${n}`, filterData: { schools_count: 2, price: 9 } })),
    total: 2, originalTotal: 2,
  }));
});

function setup(path = '/map/UA/Kyiv') {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="map/:country/:city" element={children} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return renderHook(() => ({ ...useDistrictMap(), navigate: useNavigate(), search: useLocation().search }), { wrapper });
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
  act(() => result.current.handleDistrictClick(first));
  act(() => result.current.handleCloseModal());
  act(() => result.current.handleDistrictClick(second));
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
  fixture.access = { isFree: false, isRealtor: false };
  const { result } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  act(() => result.current.handleFiltersChange({ education: { price: '0', schools_count: undefined } }));
  await waitFor(() => expect(fixture.search).toHaveBeenCalledTimes(2));
  expect(fixture.search.mock.calls[1][2]).toEqual({ price: '0' });
});

it('closes the district with "Back" and never leaves the map on a double click', async () => {
  const { result } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  act(() => result.current.handleDistrictClick(result.current.districtsToDisplay[0]));
  expect(result.current.search).toBe('?district=Kyiv+1');
  await act(async () => { await result.current.navigate(-1); });
  expect(result.current.isModalOpen).toBe(false);
  act(() => result.current.handleDistrictClick(result.current.districtsToDisplay[0]));
  act(() => { result.current.handleCloseModal(); result.current.handleCloseModal(); });
  expect(result.current).toMatchObject({ isModalOpen: false, city: 'Kyiv', search: '' });
});

it('keeps filters and the page in the address, and a new filter starts from the first page', async () => {
  fixture.access = { isFree: false, isRealtor: false };
  const { result } = setup('/map/UA/Kyiv?education.schools_count=true&page=3');
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  expect(fixture.search.mock.calls[0][2]).toEqual({ schools_count: true });
  expect(result.current.page).toBe(3);
  act(() => result.current.handleFiltersChange({ education: { schools_count: true, price: '900' } }));
  expect(result.current.search).toBe('?education.schools_count=true&education.price=900');
  expect(result.current.page).toBe(1);
});

it('drops filters of a shared link that this person cannot use', async () => {
  const { result } = setup('/map/UA/Kyiv?education.price=5&unknown.field=1');
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  expect(fixture.search.mock.calls[0][2]).toEqual({});
});

it('waits for the plan, so a paying user loads the city once', async () => {
  Object.assign(fixture.access, { isLoading: true });
  const { result, rerender } = setup();
  expect(result.current.isLoading).toBe(true);
  fixture.access = { isFree: false, isRealtor: true };
  rerender();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  expect(fixture.search).toHaveBeenCalledTimes(1);
});

it('keeps the former list while a filter is applied, but never that of another city', async () => {
  fixture.access = { isFree: false, isRealtor: false };
  const { result } = setup();
  await waitFor(() => expect(result.current.districtsToDisplay).toHaveLength(2));
  fixture.search.mockReturnValue(new Promise(() => {}));
  act(() => result.current.handleFiltersChange({ education: { schools_count: true } }));
  await waitFor(() => expect(fixture.search).toHaveBeenCalledTimes(2));
  expect(result.current.isLoading).toBe(false);
  expect(result.current.districtsToDisplay).toHaveLength(2);
  await act(async () => { await result.current.navigate('/map/UA/Lviv'); });
  await waitFor(() => expect(result.current.isLoading).toBe(true));
  expect(result.current.districtsToDisplay).toHaveLength(0);
});
