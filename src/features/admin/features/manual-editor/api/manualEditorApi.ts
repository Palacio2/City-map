import { loadSupabaseExtras } from '@/shared/api/supabaseClient';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';

const PHOTO_BUCKET = 'district-photos';

export const manualEditorApi = {
    saveDistrict: async (districtId: string, payload: Record<string, unknown>, photo: File | null): Promise<void> => {
        if (!photo) {
            await adminGeoApi.manageDistrict({ action: 'save', districtId, payload });
            return;
        }
        const fileName = `${districtId}-${Date.now()}.webp`;
        const bucket = (await loadSupabaseExtras()).storage.from(PHOTO_BUCKET);
        const { error } = await bucket.upload(fileName, photo, { contentType: 'image/webp' });
        if (error) throw error;
        try {
            const photo_url = bucket.getPublicUrl(fileName).data.publicUrl;
            await adminGeoApi.manageDistrict({ action: 'save', districtId, payload: { ...payload, photo_url } });
        } catch (reason) {
            // Without the saved row nothing points to the new picture.
            await bucket.remove([fileName]).catch(() => undefined);
            throw reason;
        }
    }
};
