import imageCompression from 'browser-image-compression';
import { loadSupabaseExtras } from '@/shared/api/supabaseClient';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';

const PHOTO_BUCKET = 'district-photos';
/** For the copy that cards show; get-district-photo looks for it in small/. */
const SMALL_PHOTO = { maxSizeMB: 0.05, maxWidthOrHeight: 500, useWebWorker: false, fileType: 'image/webp' };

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
        // Without the copy cards show the photo itself, so a failure here stops nothing.
        const small = `small/${fileName}`;
        await imageCompression(photo, SMALL_PHOTO)
            .then(file => bucket.upload(small, file, { contentType: 'image/webp' }))
            .catch(reason => console.warn('Small copy of the photo', reason));
        try {
            const photo_url = bucket.getPublicUrl(fileName).data.publicUrl;
            await adminGeoApi.manageDistrict({ action: 'save', districtId, payload: { ...payload, photo_url } });
        } catch (reason) {
            // Without the saved row nothing points to the new picture.
            await bucket.remove([fileName, small]).catch(() => undefined);
            throw reason;
        }
    }
};
