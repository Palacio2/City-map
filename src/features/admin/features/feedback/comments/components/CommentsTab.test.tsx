import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { ModalProvider } from '@/features/admin/core/context/ModalProvider';
import CommentsTab from './CommentsTab';

const { api, users, admin } = vi.hoisted(() => ({
  api: { getComments: vi.fn(), hideComment: vi.fn(), deleteComment: vi.fn() },
  users: { getUsers: vi.fn() },
  admin: { current: {} as object },
}));
vi.mock('../api/adminCommentsApi', () => ({ adminCommentsApi: api }));
vi.mock('@/features/admin/features/users/api/adminUsersAPI', () => ({ adminUsersAPI: users }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: { getCitiesList: async () => ({ cities: [] }), getDistricts: async () => [] } }));
vi.mock('@/features/admin/core/context/useAdmin', () => ({ useAdmin: () => ({ currentAdmin: admin.current }) }));
vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return { useTranslation: () => ({ t, i18n: { language: 'uk' } }) };
});

const comment = { id: 'c1', content: 'Nice place', is_hidden: false, created_at: '2026-01-01T00:00:00Z', user_id: 'u1' };
const mount = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <ModalProvider><CommentsTab /></ModalProvider>
  </QueryClientProvider>,
);

beforeEach(() => {
  vi.clearAllMocks();
  admin.current = { id: 'root', role: 'super_admin' };
  api.getComments.mockResolvedValue([comment]);
  api.deleteComment.mockResolvedValue({ success: true });
  users.getUsers.mockResolvedValue([{ id: 'u1', email: 'author@x.pl', role: 'user' }]);
});

it('deletes a comment only after a confirmation', async () => {
  mount();
  expect(await screen.findByText('author@x.pl')).toBeInTheDocument();
  fireEvent.click(screen.getByTitle('admin_comments.tab.delete_forever'));
  expect(await screen.findByText('admin_comments.tab.delete_desc')).toBeInTheDocument();
  expect(api.deleteComment).not.toHaveBeenCalled();
  const buttons = screen.getAllByRole('button', { name: 'admin_comments.tab.delete_btn' });
  fireEvent.click(buttons[buttons.length - 1]);
  await waitFor(() => expect(api.deleteComment).toHaveBeenCalledWith('c1'));
});

it('works for a moderator without access to the users list and offers only allowed actions', async () => {
  admin.current = { id: 'm', role: 'admin', allowed_tabs: ['comments'], cities: ['city'] };
  api.getComments.mockResolvedValue([{ ...comment, districts: { id: 'd', name: 'District', city_id: 'city' } }]);
  mount();
  expect(await screen.findByText('Nice place')).toBeInTheDocument();
  expect(users.getUsers).not.toHaveBeenCalled();
  expect(screen.queryByTitle('admin_comments.tab.delete_forever')).not.toBeInTheDocument();
});

it('reports a failed load instead of an empty list', async () => {
  api.getComments.mockRejectedValue(new Error('offline'));
  mount();
  expect(await screen.findByText('common.error')).toBeInTheDocument();
  expect(screen.queryByText('admin_comments.tab.empty')).not.toBeInTheDocument();
});
