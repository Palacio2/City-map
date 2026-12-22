import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { addTrackedDistrict, fetchTrackedDistrictsWithStats } from '../api/trackedDistrictsApi';
import { useTrackedDistricts } from './useTrackedDistricts';

const t = (key: string) => key;
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t }) }));
vi.mock('@/features/auth/context/AuthContext', () => ({ useAuth: () => ({ user: { id: 'fixture' } }) }));
vi.mock('../api/trackedDistrictsApi', () => ({
  fetchTrackedDistrictsWithStats: vi.fn(), addTrackedDistrict: vi.fn(), removeTrackedDistrict: vi.fn(),
}));

const saved = (id: string) => ({ id, country: 'Country', city: 'City', district: id });
const picked = (name: string) => ({ id: name, name, country: 'Country', city: 'City' });
function renderTracked() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useTrackedDistricts(), { wrapper });
}
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); vi.stubGlobal('alert', vi.fn()); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('closes the selector and shows the saved districts when only some of them were added', async () => {
  vi.mocked(fetchTrackedDistrictsWithStats).mockResolvedValueOnce([]).mockResolvedValue([saved('A')]);
  vi.mocked(addTrackedDistrict).mockResolvedValueOnce(saved('A')).mockRejectedValueOnce(new Error('duplicate'));
  const { result } = renderTracked();
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  act(() => result.current.setIsModalOpen(true));
  await act(() => result.current.handleAddSubmit([picked('A'), picked('B')]));
  expect(result.current.isModalOpen).toBe(false);
  await waitFor(() => expect(result.current.visibleItems).toEqual([saved('A')]));
  expect(alert).toHaveBeenCalledExactlyOnceWith('stats.errors.add_failed');
});

it('distinguishes a failed request from an empty list', async () => {
  vi.mocked(fetchTrackedDistrictsWithStats).mockReset().mockRejectedValue(new Error('Unavailable'));
  const { result } = renderTracked();
  await waitFor(() => expect(result.current.hasError).toBe(true));
});
