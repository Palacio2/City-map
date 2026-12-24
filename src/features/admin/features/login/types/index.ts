export type AuthStep = 'credentials' | 'mfa_setup' | 'mfa_verify';

export interface MfaChallenge {
  step: Exclude<AuthStep, 'credentials'>;
  factorId: string;
  qrCodeUrl: string | null;
  /** The same key as in the QR code, for typing by hand. */
  secret: string | null;
}
