import { afterEach, expect, it, vi } from 'vitest';
import { loadExportSettings, mergeProfileSettings, saveExportSettings } from './exportSettings';

const settings = { agencyName: 'Agency', phone: '', website: '', comments: 'note', logo: null };
const uploaded = 'data:image/png;base64,AA';
const profile = { agencyName: 'Profile', phone: '1', logoUrl: 'https://fixture.invalid/new' };
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

it('never reuses an expiring signed logo URL but keeps an uploaded logo', () => {
  saveExportSettings({ ...settings, logo: 'https://fixture.invalid/old' });
  expect(loadExportSettings()).toEqual({ ...settings, comments: '' });
  localStorage.setItem('geo_analyzer_export_settings', JSON.stringify({ ...settings, logo: 'https://fixture.invalid/old' }));
  expect(loadExportSettings().logo).toBeNull();
  saveExportSettings({ ...settings, logo: uploaded });
  expect(loadExportSettings().logo).toBe(uploaded);
});

it('replaces a previous signed URL with the renewed one and fills only empty fields', () => {
  expect(mergeProfileSettings({ ...settings, logo: 'https://fixture.invalid/old' }, profile))
    .toMatchObject({ agencyName: 'Agency', phone: '1', logo: profile.logoUrl });
  expect(mergeProfileSettings({ ...settings, logo: uploaded }, profile).logo).toBe(uploaded);
});

it('does not block the report when storage is full or damaged', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
  expect(() => saveExportSettings({ ...settings, logo: uploaded })).not.toThrow();
  vi.restoreAllMocks();
  localStorage.setItem('geo_analyzer_export_settings', '{broken');
  expect(loadExportSettings().agencyName).toBe('');
});
