import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import type { DistrictData } from '@/shared/types/district.types';
import { favoritesApi } from '../api/favoritesApi';
import { useFavoritesState } from './useFavoritesState';

const filters = vi.hoisted(() => ({ config: {} as object | null, error: null as Error | null }));
vi.mock('../api/favoritesApi', () => ({ favoritesApi: { getFavorites: vi.fn(), addFavorite: vi.fn(), removeFavorite: vi.fn() } }));
vi.mock('@/shared/hooks/useFiltersConfig', () => ({ useFiltersConfig: () => filters }));
vi.mock('@/features/auth/context/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: true }) }));
vi.mock('@/features/subscription/context/SubscriptionContext', () => ({ useSubscription: () => ({ isFree: false, isRealtor: false }) }));

let server: DistrictData[];
function deferred() {
  let resolve!: () => void, reject!: (error: Error) => void;
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}
function renderFavorites() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(useFavoritesState, { wrapper });
}
const ids = (state: { favorites: DistrictData[] }) => state.favorites.map(f => f.id);

beforeEach(() => {
  vi.resetAllMocks();
  filters.config = {}; filters.error = null;
  server = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  vi.mocked(favoritesApi.getFavorites).mockImplementation(async () => server);
});

it('restores a district at its place when removal fails, keeping another pending toggle', async () => {
  const { result } = renderFavorites();
  await waitFor(() => expect(ids(result.current)).toEqual(['a', 'b', 'c']));
  const removal = deferred(), adding = deferred();
  vi.mocked(favoritesApi.removeFavorite).mockReturnValue(removal.promise);
  vi.mocked(favoritesApi.addFavorite).mockReturnValue(adding.promise);

  let failed!: Promise<unknown>;
  act(() => { failed = result.current.toggleFavorite({ id: 'b' }).catch(error => error); });
  await waitFor(() => expect(ids(result.current)).toEqual(['a', 'c']));
  act(() => { void result.current.toggleFavorite({ id: 'd' }); });
  await waitFor(() => expect(ids(result.current)).toEqual(['a', 'c', 'd']));

  await act(async () => { removal.reject(new Error('Unavailable')); await failed; });
  await waitFor(() => expect(ids(result.current)).toEqual(['a', 'b', 'c', 'd']));
  expect(favoritesApi.getFavorites).toHaveBeenCalledTimes(1);

  server = [...server, { id: 'd' }];
  await act(async () => { adding.resolve(); });
  await waitFor(() => expect(favoritesApi.getFavorites).toHaveBeenCalledTimes(2));
  expect(ids(result.current)).toEqual(['a', 'b', 'c', 'd']);
});

it('sends a quick add and remove of one district in order', async () => {
  const { result } = renderFavorites();
  await waitFor(() => expect(result.current.favorites).toHaveLength(3));
  const adding = deferred();
  vi.mocked(favoritesApi.addFavorite).mockReturnValue(adding.promise);
  vi.mocked(favoritesApi.removeFavorite).mockResolvedValue();
  act(() => { void result.current.toggleFavorite({ id: 'd' }); });
  await waitFor(() => expect(result.current.isFavorite('d')).toBe(true));
  act(() => { void result.current.toggleFavorite({ id: 'd' }); });
  await waitFor(() => expect(result.current.isFavorite('d')).toBe(false));
  expect(favoritesApi.removeFavorite).not.toHaveBeenCalled();
  await act(async () => { adding.resolve(); });
  await waitFor(() => expect(favoritesApi.removeFavorite).toHaveBeenCalledExactlyOnceWith('d'));
  expect(favoritesApi.addFavorite).toHaveBeenCalledTimes(1);
});

it('reports a failed request and a pending configuration instead of an empty list', async () => {
  vi.mocked(favoritesApi.getFavorites).mockRejectedValue(new Error('Unavailable'));
  const failed = renderFavorites();
  await waitFor(() => expect(failed.result.current.hasError).toBe(true));
  filters.config = null;
  const waiting = renderFavorites();
  expect(waiting.result.current).toMatchObject({ isLoading: true, hasError: false });
  filters.error = new Error('Unavailable');
  waiting.rerender();
  expect(waiting.result.current).toMatchObject({ isLoading: false, hasError: true });
});
