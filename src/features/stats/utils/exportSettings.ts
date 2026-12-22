import type { ExportCustomData, ExportProfileData } from '../types/comparison';

const STORAGE_KEY = 'geo_analyzer_export_settings';
const EMPTY_SETTINGS: ExportCustomData = { agencyName: '', phone: '', website: '', comments: '', logo: null };

// Signed profile URLs expire, so only an uploaded image may outlive the page.
const isUploadedLogo = (logo: unknown): logo is string => typeof logo === 'string' && logo.startsWith('data:');

export function loadExportSettings(): ExportCustomData {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<ExportCustomData> | null;
    return { ...EMPTY_SETTINGS, ...saved, logo: isUploadedLogo(saved?.logo) ? saved.logo : null };
  } catch {
    return { ...EMPTY_SETTINGS };
  }
}

export function saveExportSettings(data: ExportCustomData): void {
  const saved = { ...data, comments: '', logo: isUploadedLogo(data.logo) ? data.logo : null };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // A large logo can exceed the quota; the report itself must still be generated.
  }
}

export const mergeProfileSettings = (current: ExportCustomData, profile: ExportProfileData): ExportCustomData => ({
  ...current,
  agencyName: current.agencyName || profile.agencyName,
  phone: current.phone || profile.phone,
  logo: isUploadedLogo(current.logo) ? current.logo : profile.logoUrl,
});
