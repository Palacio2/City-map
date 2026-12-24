import type { TFunction } from 'i18next';
import { expect, it } from 'vitest';
import { errorTextOr } from './errorText';

const t = ((key: string) => 'translated ' + key) as unknown as TFunction;

it('never shows a raw server code or message', () => {
  expect(errorTextOr(new Error('payment.errors.create_failed'), t, 'fallback')).toBe('translated payment.errors.create_failed');
  expect(errorTextOr(new Error('Subscription already ended'), t, 'fallback')).toBe('fallback');
});
it('keeps the specific text of recognised errors', () => {
  expect(errorTextOr(new Error('Failed to fetch'), t, 'fallback')).toBe('translated profile.errors.network_error');
});
