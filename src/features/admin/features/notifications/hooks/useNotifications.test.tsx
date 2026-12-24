import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useNotifications } from './useNotifications';

const { api, modals } = vi.hoisted(() => ({
  api: { getAll: vi.fn(), create: vi.fn(), updateStatus: vi.fn(), delete: vi.fn() },
  modals: { showConfirm: vi.fn(), showAlert: vi.fn() },
}));
vi.mock('../api/adminNotificationsApi', () => ({ adminNotificationsApi: api }));
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });

const mount = async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useNotifications(), { wrapper });
  await waitFor(() => expect(result.current.notifications).toHaveLength(1));
  return result;
};

beforeEach(() => {
  vi.clearAllMocks();
  api.getAll.mockResolvedValue([{ id: '1', message: 'Text', type: 'info', is_active: true }]);
  for (const call of [api.create, api.updateStatus, api.delete]) call.mockResolvedValue({});
});

it('publishes the trimmed text once, clears the form and reloads the list', async () => {
  const result = await mount();
  act(() => result.current.handleCreate());
  expect(api.create).not.toHaveBeenCalled();
  act(() => { result.current.setNewMessage(' Hello '); result.current.setNewType('warning'); });
  act(() => result.current.handleCreate());
  await waitFor(() => expect(result.current.newMessage).toBe(''));
  expect(api.create).toHaveBeenCalledExactlyOnceWith({ message: 'Hello', type: 'warning', is_active: true });
  await waitFor(() => expect(api.getAll).toHaveBeenCalledTimes(2));
});

it('keeps the text when publishing fails', async () => {
  api.create.mockRejectedValue(new Error('offline'));
  const result = await mount();
  act(() => result.current.setNewMessage('Hello'));
  act(() => result.current.handleCreate());
  await waitFor(() => expect(modals.showAlert).toHaveBeenCalledWith('common.error', expect.any(String), 'error'));
  expect(result.current.newMessage).toBe('Hello');
});

it('switches the status and deletes only after a confirmation', async () => {
  const result = await mount();
  act(() => result.current.toggleStatus('1', true));
  await waitFor(() => expect(api.updateStatus).toHaveBeenCalledWith('1', false));
  act(() => result.current.deleteNotification('1'));
  expect(api.delete).not.toHaveBeenCalled();
  act(() => modals.showConfirm.mock.calls[0][2]());
  await waitFor(() => expect(api.delete).toHaveBeenCalledWith('1'));
});
