import { STORAGE_PREFIXES } from '@/shared/config/constants';

type DistrictFields = Record<string, unknown>;

// Account switching clears drafts by this prefix (see auth/utils/accountStorage).
const draftKey = (districtId: string) => STORAGE_PREFIXES.DISTRICT_DRAFT + districtId;

export const readDistrictDraft = (districtId: string): DistrictFields => {
    try {
        return JSON.parse(localStorage.getItem(draftKey(districtId)) || '{}') || {};
    } catch {
        return {};
    }
};

/** Stores edited fields only, so a draft never hides newer values of other fields. */
export const updateDistrictDraft = (districtId: string, changes: DistrictFields) => {
    try {
        localStorage.setItem(draftKey(districtId), JSON.stringify({ ...readDistrictDraft(districtId), ...changes }));
    } catch (error) {
        // Storage may be full; editing itself must keep working.
        console.warn('District draft was not stored:', error);
    }
};

// A picture is too large for the browser storage, so it is kept until the page is reloaded.
const photoDrafts = new Map<string, File>();
export const readPhotoDraft = (districtId: string) => photoDrafts.get(districtId) ?? null;
export const savePhotoDraft = (districtId: string, photo: File) => { photoDrafts.set(districtId, photo); };

export const hasDistrictDraft = (districtId: string) => photoDrafts.has(districtId) || Object.keys(readDistrictDraft(districtId)).length > 0;

export const clearDistrictDraft = (districtId: string) => {
    photoDrafts.delete(districtId);
    localStorage.removeItem(draftKey(districtId));
};
