type DistrictFields = Record<string, unknown>;

// Account switching clears drafts by this prefix (see auth/utils/accountStorage).
const draftKey = (districtId: string) => `draft_district_${districtId}`;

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

export const clearDistrictDraft = (districtId: string) => localStorage.removeItem(draftKey(districtId));
