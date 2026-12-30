import { edgeRes } from '@/shared/api/edgeClient';
import { loadSupabaseExtras } from '@/shared/api/supabaseClient';
import type { FeedbackPayload } from '../types';

export const feedbackApi = {
  /** Uploads to the user's private folder and returns the object path. */
  uploadScreenshot: async (userId: string, screenshot: File | Blob): Promise<string> => {
    const fileName = `${userId}/${crypto.randomUUID()}.jpg`;
    const { error } = await (await loadSupabaseExtras()).storage
      .from('feedback_images')
      .upload(fileName, screenshot);

    if (error) throw error;
    return fileName;
  },
  submit: async (payload: FeedbackPayload): Promise<void> => {
    await edgeRes('submit-contact-form', {
      ...payload,
      email: payload.email || 'anonymous@kvartals.com',
    });
  }
};
