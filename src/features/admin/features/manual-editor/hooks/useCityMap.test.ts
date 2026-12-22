import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { useCityMap } from './useCityMap';

const modals = vi.hoisted(() => ({ showAlert: vi.fn() }));
vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => ({ fieldsConfig: [] }) }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: { getMapData: vi.fn() } }));

it('reports a failed load instead of showing an empty city map', async () => {
  vi.mocked(adminGeoApi.getMapData).mockRejectedValue(new Error('offline'));
  const city = { id: 'a', name: 'A' };
  const { result } = renderHook(() => useCityMap(true, city));
  await waitFor(() => expect(modals.showAlert).toHaveBeenCalledWith('common.error', 'offline', 'error'));
  expect(result.current.loading).toBe(false);
});
