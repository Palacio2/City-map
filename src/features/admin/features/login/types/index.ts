export type AuthStep = 'credentials' | 'mfa_setup' | 'mfa_verify';

export interface MfaChallenge {
  step: Exclude<AuthStep, 'credentials'>;
  factorId: string;
  qrCodeUrl: string | null;
}
