import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { DistrictComments } from './DistrictComments';

const api = vi.hoisted(() => ({ fetchComments: vi.fn(), addComment: vi.fn() }));
vi.mock('../api/commentsApi', () => api);
vi.mock('@/features/profile/api/storageApi', () => ({ getSignedAvatarUrl: vi.fn() }));
vi.mock('@/features/auth/context/useAuth', () => ({
  useAuth: () => ({ session: { user: { id: 'me', email: 'me@example.invalid', user_metadata: {} } } }),
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pl' } }) }));

const comment = (id: string, extra = {}) => ({
  id, district_id: 'd', user_id: 'u', content: `text ${id}`, rating: 4, is_hidden: false,
  created_at: '2026-10-03T12:00:00Z', full_name: 'Olena', ...extra,
});
const page = (...data: ReturnType<typeof comment>[]) => ({ data, hasMore: false });
const show = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <DistrictComments districtId="d" />
  </QueryClientProvider>
);

beforeEach(() => {
  api.fetchComments.mockReset().mockResolvedValue(page(comment('1')));
  api.addComment.mockReset();
  vi.spyOn(window, 'alert').mockImplementation(() => {});
});

it('offers a retry instead of the empty state when loading fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  api.fetchComments.mockRejectedValueOnce(new Error('unavailable'));
  show();
  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(screen.queryByText('comments.empty')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'district.actions.retry' }));
  expect(await screen.findByText('text 1')).toBeInTheDocument();
});

it('reloads the list after a submit, because the inserted row has no author name', async () => {
  show();
  await screen.findByText('text 1');
  api.addComment.mockResolvedValue(comment('2', { full_name: undefined }));
  api.fetchComments.mockResolvedValue(page(comment('2', { full_name: 'Me Myself' }), comment('1')));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: ' text 2 ' } });
  fireEvent.click(screen.getByRole('button', { name: 'comments.submit' }));
  expect(await screen.findByText('Me Myself')).toBeInTheDocument();
  expect(api.addComment).toHaveBeenCalledWith('d', 'text 2', 5);
  expect(screen.getByRole('textbox')).toHaveValue('');
});

it('keeps the draft when a submit fails', async () => {
  show();
  await screen.findByText('text 1');
  api.addComment.mockRejectedValue(new Error('quota'));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'draft' } });
  fireEvent.click(screen.getByRole('button', { name: 'comments.submit' }));
  await waitFor(() => expect(window.alert).toHaveBeenCalledWith('comments.add_error'));
  expect(screen.getByRole('textbox')).toHaveValue('draft');
});

it('shows older comments on request', async () => {
  api.fetchComments.mockResolvedValueOnce({ data: [comment('1')], hasMore: true }).mockResolvedValueOnce(page(comment('2')));
  show();
  fireEvent.click(await screen.findByRole('button', { name: 'comments.load_more' }));
  expect(await screen.findByText('text 2')).toBeInTheDocument();
  expect(api.fetchComments).toHaveBeenLastCalledWith('d', 1);
  expect(screen.queryByRole('button', { name: 'comments.load_more' })).toBeNull();
});

it('formats comment dates in the application language', async () => {
  show();
  expect(await screen.findByText(/3 października 2026/)).toBeInTheDocument();
});
