import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useMapCities } from './useMapCities';

const eq = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { from: () => ({ select: () => ({ eq }) }) } }));

const fetchMock = vi.fn();
beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset().mockResolvedValue({ json: async () => [{ lat: '50.4', lon: '30.5' }] });
  vi.stubGlobal('fetch', fetchMock);
  eq.mockResolvedValue({ data: [{ name: 'Kyiv' }, { name: 'Lviv' }], error: null });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('shows cities even when the stored coordinates are damaged', async () => {
  localStorage.setItem('city_coords_cache', '{broken');
  eq.mockResolvedValue({ data: [{ name: 'Kyiv' }], error: null });
  const { result } = renderHook(() => useMapCities());
  await waitFor(() => expect(result.current.cities).toEqual([{ name: 'Kyiv', coords: [50.4, 30.5], zoom: 14 }]), { timeout: 3000 });
});

it('stops geocoding after unmount and keeps coordinates already received', async () => {
  vi.useFakeTimers();
  const { unmount } = renderHook(() => useMapCities());
  await act(() => vi.advanceTimersByTimeAsync(10));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  unmount();
  await vi.advanceTimersByTimeAsync(5000);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(JSON.parse(localStorage.getItem('city_coords_cache') || '{}')).toEqual({ Kyiv: [50.4, 30.5] });
});
