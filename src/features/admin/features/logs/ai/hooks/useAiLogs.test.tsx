import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useAiLogs } from './useAiLogs';

const { api, modals } = vi.hoisted(() => ({
  api: { getAiLogs: vi.fn(), insertAiLog: vi.fn() }, modals: { showConfirm: vi.fn(), showAlert: vi.fn() },
}));
vi.mock('../../api/adminLogsApi', () => ({ adminLogsApi: api }));
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/context/useAdmin', () => ({ useAdmin: () => ({ currentAdmin: { id: 'root' } }) }));
vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });

const mount = async (canManage: boolean, enabled: boolean) => {
  api.getAiLogs.mockResolvedValue({ logs: [], enabled });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useAiLogs(canManage), { wrapper });
  await waitFor(() => expect(result.current.loading).toBe(false));
  return result;
};

beforeEach(() => { vi.clearAllMocks(); api.insertAiLog.mockResolvedValue({}); });

it.each([[true, 'disabled_ai'], [false, 'enabled_ai']])('asks before switching the AI when enabled is %s', async (enabled, action) => {
  const result = await mount(true, enabled);
  expect(result.current.aiEnabled).toBe(enabled);
  act(() => result.current.toggleAi());
  expect(api.insertAiLog).not.toHaveBeenCalled();
  act(() => modals.showConfirm.mock.calls[0][2]());
  await waitFor(() => expect(api.insertAiLog).toHaveBeenCalledWith({ system_action: action }));
  await waitFor(() => expect(api.getAiLogs).toHaveBeenCalledTimes(2));
});

it('does nothing without the right to switch it', async () => {
  const result = await mount(false, true);
  act(() => result.current.toggleAi());
  expect(modals.showConfirm).not.toHaveBeenCalled();
});
