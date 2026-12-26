export interface ContactMessagePayload {
  name: string;
  email: string;
  message: string;
  consent_accepted: boolean;
  captcha_token?: string;
  /** A hidden field that only bots fill in. */
  website: string;
}

export interface ContactFormState {
  name: string;
  email: string;
  message: string;
}

export type ContactFormStatus = 'idle' | 'loading' | 'success' | 'error' | 'limited';
