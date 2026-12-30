import { expect, it, vi } from 'vitest';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

const files: string[] = [];
vi.stubGlobal('fetch', async (address: string) => {
  const language = address.slice('/locales/'.length, -'.json'.length);
  files.push(language);
  return Response.json({ 'common.save': `save ${language}`, 'common.fields.parks_count': 'from the file' });
});

const config = { leisure: { key: 'leisure', fields: [
  { key: 'museum_test', dbKey: 'museum_test', type: 'number', labels: { uk: 'Музеї', en: 'Museums', pl: 'Muzea' } },
  { key: 'parks_count', dbKey: 'parks_count', type: 'number', labels: { uk: 'Парки', en: 'Parks', pl: 'Parki' } },
] } } as unknown as DynamicDistrictConfig;

it('names a field created in the admin panel in every language and still loads the other texts', async () => {
  const { default: i18n } = await import('./i18n');
  const { applyFieldNames } = await import('./fieldNames');
  await i18n.changeLanguage('uk');
  expect(i18n.t('common.fields.museum_test')).toBe('common.fields.museum_test');
  applyFieldNames(config);
  expect(i18n.t('common.fields.museum_test')).toBe('Музеї');
  await i18n.changeLanguage('pl');
  expect(files).toContain('pl');
  expect(i18n.t('common.save')).toBe('save pl');
  expect(i18n.t('common.fields.museum_test')).toBe('Muzea');
  expect(i18n.t('common.fields.parks_count')).toBe('Parki');
});
