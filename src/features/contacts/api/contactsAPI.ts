import { edgeRes } from '@/shared/api/edgeClient';
import type { ContactMessagePayload } from '../types';

export const contactsAPI = {
  submitMessage: async (payload: ContactMessagePayload): Promise<void> => {
    await edgeRes('submit-contact-form', { ...payload, type: 'contact' });
  }
};
