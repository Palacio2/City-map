import type { TFunction } from 'i18next';
import { expect, it } from 'vitest';
import { mapSupabaseError } from './errorHandler';

const t = ((key: string) => 'translated ' + key) as unknown as TFunction;

it('never shows a raw server code or message', () => {
  expect(mapSupabaseError(new Error('payment.errors.create_failed'), t, 'fallback')).toBe('translated payment.errors.create_failed');
  expect(mapSupabaseError(new Error('Subscription already ended'), t, 'fallback')).toBe('fallback');
});
it('keeps the specific text of recognised errors', () => {
  expect(mapSupabaseError(new Error('Failed to fetch'), t, 'fallback')).toBe('translated profile.errors.network_error');
});
it('explains a stolen password', () => {
  const error = Object.assign(new Error('Password is known to be weak and easy to guess, please choose a different one.'), { code: 'weak_password' });
  expect(mapSupabaseError(error, t)).toBe('translated profile.errors.password_pwned');
});
