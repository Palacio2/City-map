import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { ModalProvider } from '@/features/admin/core/context/ModalProvider';
import UsersTab from './UsersTab';

const api = vi.hoisted(() => ({
  getUsers: vi.fn(), getAvailableCities: vi.fn(), updateUser: vi.fn(), manageFinance: vi.fn(),
}));
vi.mock('../api/adminUsersAPI', () => ({ adminUsersAPI: api }));
vi.mock('react-i18next', () => {
  const t = (key: string, options?: object) => options ? `${key} ${JSON.stringify(options)}` : key;
  return { useTranslation: () => ({ t, i18n: { language: 'uk' } }) };
});
vi.mock('@/features/admin/core/context/useAdmin', () => ({
  useAdmin: () => ({ currentAdmin: { id: 'root', role: 'super_admin' } }),
}));

const mount = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><ModalProvider><UsersTab /></ModalProvider></MemoryRouter>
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

it('shows whose role changes before it is changed', async () => {
  api.getUsers.mockResolvedValue([{ ...admin, role: 'user' }]);
  mount();
  fireEvent.click(await screen.findByText('admin_users.table.make_admin'));
  expect(await screen.findByText(/admin_users\.confirm\.role_desc.*a@x\.pl.*"tabs":3/)).toBeInTheDocument();
  expect(api.updateUser).not.toHaveBeenCalled();
});

it('revokes a gift only after a confirmation and offers it only for a gifted plan', async () => {
  api.getUsers.mockResolvedValue([{ ...admin, role: 'user', gift: { plan: 'premium', ends_at: '2027-01-01T00:00:00Z' } }]);
  api.manageFinance.mockResolvedValue({ success: true });
  mount();
  fireEvent.click(await screen.findByTitle('admin_users.tab.gift_title'));
  fireEvent.click(await screen.findByRole('button', { name: 'admin_users.gift_modal.revoke_gift' }));
  expect(await screen.findByText(/admin_users\.confirm\.revoke_gift_desc.*a@x\.pl/)).toBeInTheDocument();
  expect(api.manageFinance).not.toHaveBeenCalled();
  const buttons = screen.getAllByRole('button', { name: 'admin_users.gift_modal.revoke_gift' });
  fireEvent.click(buttons[buttons.length - 1]);
  await waitFor(() => expect(api.manageFinance).toHaveBeenCalledWith('revoke_gift', expect.anything()));
});

it.each([
  ['admin_users.tab.delete_user', /admin_users\.confirm\.delete_desc.*a@x\.pl/, 'admin_users.confirm.delete_btn', 'delete_user'],
  ['admin_users.tab.terminate_sessions', 'admin_users.confirm.terminate_desc', 'admin_users.confirm.terminate_btn', 'terminate_sessions'],
])('%s waits for a confirmation', async (button, question, confirm, action) => {
  mount();
  fireEvent.click(await screen.findByTitle(button));
  expect(await screen.findByText(question)).toBeInTheDocument();
  expect(api.updateUser).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: confirm }));
  await waitFor(() => expect(api.updateUser).toHaveBeenCalledWith('admin-1', action, undefined));
});
