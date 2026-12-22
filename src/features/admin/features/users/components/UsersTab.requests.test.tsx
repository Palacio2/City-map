import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import UsersTab from './UsersTab';

const api = vi.hoisted(() => ({
  getUsers: vi.fn(), getAvailableCities: vi.fn(), updateUser: vi.fn(), manageFinance: vi.fn(),
}));
vi.mock('../api/adminUsersAPI', () => ({ adminUsersAPI: api }));
vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return { useTranslation: () => ({ t }) };
});
vi.mock('@/features/admin/core/context/AdminContext', () => ({
  useAdmin: () => ({ currentAdmin: { id: 'root', role: 'super_admin' } }),
}));
vi.mock('@/features/admin/core/hooks/useActionLogger', () => ({
  useActionLogger: () => ({ withLogging: (_name: string, run: () => Promise<unknown>) => run() }),
}));

const mount = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><UsersTab /></MemoryRouter>
  </QueryClientProvider>,
);
const admin = {
  id: 'admin-1', email: 'a@x.pl', role: 'admin', plan: 'free', created_at: '2026-01-01T00:00:00Z',
  cities: [], allowed_tabs: ['dashboard', 'users', 'users.delete'],
};

beforeEach(() => {
  vi.clearAllMocks();
  api.getUsers.mockResolvedValue([admin]);
  api.getAvailableCities.mockResolvedValue([]);
  api.updateUser.mockResolvedValue({ success: true });
});

it('reports a failed load with a retry instead of an empty user list', async () => {
  api.getUsers.mockRejectedValueOnce(new Error('offline'));
  mount();
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('offline');
  expect(screen.queryByText('admin_users.tab.empty')).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('common.refresh'));
  expect(await screen.findByText('a@x.pl')).toBeInTheDocument();
});

it('reports failed city loading instead of claiming there are no cities', async () => {
  api.getAvailableCities.mockRejectedValue(new Error('offline'));
  mount();
  fireEvent.click(await screen.findByText('admin_users.tab.assign_cities_btn'));
  expect(await screen.findByRole('alert')).toHaveTextContent('common.error');
  expect(screen.queryByText('admin_users.city_modal.empty')).not.toBeInTheDocument();
});

it('revokes the actions of a tab together with the tab', async () => {
  mount();
  fireEvent.click(await screen.findByText('admin_users.tab.tabs_btn'));
  fireEvent.click(await screen.findByRole('button', { name: /admin_panel\.tabs\.users/ }));
  fireEvent.click(screen.getByText('common.save'));
  await waitFor(() => expect(api.updateUser).toHaveBeenCalledWith('admin-1', 'update_tabs', { tabs: ['dashboard'] }));
});
