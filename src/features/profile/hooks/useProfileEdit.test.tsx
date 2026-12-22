import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { getProfile, updateProfile } from '../api/profileApi';
import { useProfileEdit } from './useProfileEdit';

vi.mock('../api/profileApi', () => ({ getProfile: vi.fn(), updateProfile: vi.fn() }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getProfile).mockResolvedValue({ id: 'A', full_name: 'Anna', email: 'old@example.com', phone: '', avatar_url: '' });
  vi.mocked(updateProfile).mockResolvedValue(undefined);
});

async function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = renderHook(({ isOpen }) => useProfileEdit(isOpen, vi.fn()), {
    initialProps: { isOpen: true },
    wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  await waitFor(() => expect(view.result.current.originalEmail).toBe('old@example.com'));
  return view;
}

it('sends a changed email together with the other fields', async () => {
  const { result } = await mount();
  act(() => { result.current.form.setValue('name', 'Maria'); result.current.form.setValue('email', 'new@example.com'); });
  await act(async () => { await result.current.onSubmit(); });
  await waitFor(() => expect(result.current.statusMessage.text).toBe('profile.edit_page.email_update_sent'));
  expect(updateProfile).toHaveBeenCalledExactlyOnceWith({ full_name: 'Maria', phone: '', email: 'new@example.com' });
});

it('does not greet the next edit with the previous result', async () => {
  const { result, rerender } = await mount();
  await act(async () => { await result.current.onSubmit(); });
  await waitFor(() => expect(result.current.statusMessage.type).toBe('success'));
  rerender({ isOpen: false });
  rerender({ isOpen: true });
  expect(result.current.statusMessage.text).toBe('');
});
