import { expect, it, vi } from 'vitest';

vi.mock('i18next-http-backend', () => ({ default: class {
  static type = 'backend';
  type = 'backend' as const;
  init() {}
  read(_language: string, _namespace: string, done: (error: null, data: object) => void) { done(null, {}); }
} }));

it('keeps the document language and the saved choice in step with the UI language', async () => {
  const { default: i18n } = await import('./i18n');
  await i18n.changeLanguage('pl');
  expect(document.documentElement.lang).toBe('pl');
  expect(localStorage.getItem('i18nextLng')).toBe('pl');
  await i18n.changeLanguage('uk');
  expect(document.documentElement.lang).toBe('uk');
});
