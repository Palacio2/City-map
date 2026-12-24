import { renderHook, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { beforeEach, expect, it, vi } from 'vitest';
import { useAccountLanguage } from './useAccountLanguage';

const mocks = vi.hoisted(() => ({ updateUser: vi.fn(), i18n: { resolvedLanguage: 'pl' as string | undefined } }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { auth: { updateUser: mocks.updateUser } } }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ i18n: mocks.i18n }) }));

const user = (locale?: string) => ({ id: 'A', user_metadata: { locale } }) as unknown as User;
beforeEach(() => { vi.clearAllMocks(); mocks.i18n.resolvedLanguage = 'pl'; mocks.updateUser.mockResolvedValue({ error: null }); });

it('saves the language of the site once and follows a change of it', async () => {
  const { rerender } = renderHook(({ account }) => useAccountLanguage(account), { initialProps: { account: user() } });
  expect(mocks.updateUser).toHaveBeenCalledExactlyOnceWith({ data: { locale: 'pl' } });
  rerender({ account: user('pl') });
  expect(mocks.updateUser).toHaveBeenCalledTimes(1);
  mocks.i18n.resolvedLanguage = 'uk';
  rerender({ account: user('pl') });
  expect(mocks.updateUser).toHaveBeenLastCalledWith({ data: { locale: 'uk' } });
});

it('does nothing for a guest, an unchanged language or before the language is known', () => {
  renderHook(() => useAccountLanguage(null));
  renderHook(() => useAccountLanguage(user('pl')));
  mocks.i18n.resolvedLanguage = undefined;
  renderHook(() => useAccountLanguage(user()));
  expect(mocks.updateUser).not.toHaveBeenCalled();
});

it('does not repeat a failed request in a loop', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  mocks.updateUser.mockResolvedValue({ error: new Error('offline') });
  const { rerender } = renderHook(() => useAccountLanguage(user()));
  await waitFor(() => expect(warn).toHaveBeenCalled());
  rerender();
  expect(mocks.updateUser).toHaveBeenCalledTimes(1);
  warn.mockRestore();
});
