import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { useMapTab } from './useMapTab';

const modals = vi.hoisted(() => ({ showAlert: vi.fn(), showConfirm: vi.fn() }));
vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => ({ fieldsConfig: [] }) }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: { getCitiesList: vi.fn(), getMapData: vi.fn() } }));

const district = (name: string) => ({ id: name, name, geojson: { type: 'Polygon', coordinates: [[[30, 50], [31, 50], [31, 51], [30, 50]]] } });
const renderMapTab = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useMapTab(), { wrapper });
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(adminGeoApi.getCitiesList).mockResolvedValue({ cities: [] });
});

it('ignores a late response of the previously selected city', async () => {
  let resolveFirst!: (value: unknown) => void;
  vi.mocked(adminGeoApi.getMapData).mockImplementation(id => id === 'a' ? new Promise(resolve => { resolveFirst = resolve; }) : Promise.resolve([district('B')]));
  const { result } = renderMapTab();
  act(() => result.current.setSelectedCity('a'));
  act(() => result.current.setSelectedCity('b'));
  await waitFor(() => expect(result.current.mapData.map(d => d.name)).toEqual(['B']));
  await act(async () => resolveFirst([district('A')]));
  expect(result.current.mapData.map(d => d.name)).toEqual(['B']);
});

it('removes districts from the map when the city is deselected', async () => {
  vi.mocked(adminGeoApi.getMapData).mockResolvedValue([district('A')]);
  const { result } = renderMapTab();
  act(() => result.current.setSelectedCity('a'));
  await waitFor(() => expect(result.current.mapData).toHaveLength(1));
  act(() => result.current.setSelectedCity(''));
  expect(result.current.mapData).toEqual([]);
});

it('reports a failed city list instead of showing an empty one', async () => {
  vi.mocked(adminGeoApi.getCitiesList).mockRejectedValue(new Error('offline'));
  renderMapTab();
  await waitFor(() => expect(modals.showAlert).toHaveBeenCalledWith('common.error', 'offline', 'error'));
});
