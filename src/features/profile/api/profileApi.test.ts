import { beforeEach, expect, it, vi } from 'vitest';
import { updateProfile } from './profileApi';

const updateUser = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { auth: { updateUser } } }));
beforeEach(() => { vi.clearAllMocks(); updateUser.mockResolvedValue({ error: null }); });

it('saves the name, phone and new email in one request', async () => {
  await updateProfile({ full_name: 'Anna', phone: '', email: 'new@example.com' });
  expect(updateUser).toHaveBeenCalledExactlyOnceWith({ email: 'new@example.com', data: { full_name: 'Anna', profile_name: 'Anna', phone: '' } });
});
it('does not start an email change when the address is the same', async () => {
  await updateProfile({ full_name: 'Anna', phone: '' });
  expect(updateUser).toHaveBeenCalledExactlyOnceWith({ data: { full_name: 'Anna', profile_name: 'Anna', phone: '' } });
});
