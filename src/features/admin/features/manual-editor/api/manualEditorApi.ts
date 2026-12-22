import { supabase } from '@/shared/api/supabaseClient';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';

const PHOTO_BUCKET = 'district-photos';

export const manualEditorApi = {
    uploadDistrictPhoto: async (districtId: string, photo: File): Promise<string> => {
        const fileName = `${districtId}-${Date.now()}.webp`;
        const bucket = supabase.storage.from(PHOTO_BUCKET);
        const { error } = await bucket.upload(fileName, photo, { contentType: 'image/webp' });
        if (error) throw error;
        return bucket.getPublicUrl(fileName).data.publicUrl;
    },

    saveDistrict: (districtId: string, payload: Record<string, unknown>) =>
        adminGeoApi.manageDistrict({ action: 'save', districtId, payload })
};
