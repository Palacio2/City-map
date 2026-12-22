export interface GitHubCommit {
  sha: string;
  version?: string;
  message: string;
  date: string;
  url: string;
}

export interface AdminTip {
  id: number;
  title: string;
  items: string[];
}

export type AuthStep = 'credentials' | 'mfa_setup' | 'mfa_verify';

export interface MfaChallenge {
  step: Exclude<AuthStep, 'credentials'>;
  factorId: string;
  qrCodeUrl: string | null;
}
