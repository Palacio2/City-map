import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { fetchDistrictsByIds } from '@/shared/api/districtsApi';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { registerComparisonEvent } from '@/shared/api/activityApi';
import { useDistrictComparison } from './useDistrictComparison';

const config = vi.hoisted(() => ({}));
vi.mock('@/shared/api/districtsApi', () => ({ fetchDistrictsByIds: vi.fn() }));
vi.mock('@/shared/hooks/useFiltersConfig', () => ({ useFiltersConfig: () => ({ config, error: null }) }));
vi.mock('@/shared/hooks/usePdfExport', () => ({ usePdfExport: () => ({ isDownloading: false, downloadPdf: vi.fn() }) }));
vi.mock('@/features/subscription/context/useSubscription', () => ({ useSubscription: () => ({ isGuest: false, isRealtor: true }) }));
vi.mock('@/shared/api/activityApi', () => ({ registerComparisonEvent: vi.fn(async () => {}) }));

const pick = (...ids: string[]) => ids.map(id => ({ id, name: id, city: 'City', country: 'Country' }));
function renderComparison() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(useDistrictComparison, { wrapper });
}
beforeEach(() => {
  sessionStorage.clear(); vi.clearAllMocks();
  vi.mocked(fetchDistrictsByIds).mockImplementation(async ids => ids.map(id => ({ id, name: String(id) })).reverse());
});

it('keeps the chosen order, counts the comparison once and hides old districts after a failure', async () => {
  const { result, rerender } = renderComparison();
  act(() => result.current.handleSelect(pick('a', 'b')));
  await waitFor(() => expect(result.current.displayDistricts.map(d => d.id)).toEqual(['a', 'b']));
  rerender();
  expect(registerComparisonEvent).toHaveBeenCalledTimes(1);

  vi.mocked(fetchDistrictsByIds).mockRejectedValueOnce(new Error('Unavailable'));
  act(() => result.current.handleSelect(pick('c', 'd')));
  await waitFor(() => expect(result.current.hasError).toBe(true));
  expect(result.current.displayDistricts).toEqual([]);
  expect(registerComparisonEvent).toHaveBeenCalledTimes(1);
});

it('starts empty when the saved selection is not a list', () => {
  sessionStorage.setItem(STORAGE_KEYS.COMPARISON_DISTRICTS, '{"id":"a"}');
  expect(renderComparison().result.current.selectedDistricts).toEqual([]);
});
