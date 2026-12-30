import { expect, it, vi } from 'vitest';

vi.stubGlobal('fetch', async () => Response.json({}));

it('keeps the document language and the saved choice in step with the UI language', async () => {
  const { default: i18n } = await import('./i18n');
  await i18n.changeLanguage('pl');
  expect(document.documentElement.lang).toBe('pl');
  expect(localStorage.getItem('i18nextLng')).toBe('pl');
  await i18n.changeLanguage('uk');
  expect(document.documentElement.lang).toBe('uk');
});
