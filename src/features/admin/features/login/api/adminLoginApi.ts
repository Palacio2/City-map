import { isAdminRole } from '@shared/permissions';
import { supabase } from '@/shared/api/supabaseClient';
import { signOutAdmin } from '@/features/admin/core/api/adminSessionApi';
import type { MfaChallenge } from '../types';

async function createMfaChallenge(email: string): Promise<MfaChallenge> {
  const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
  if (factorsError) throw factorsError;

  // `factors.totp` holds verified factors only; abandoned setups are visible in `factors.all`.
  const totpFactors = factors.all.filter(factor => factor.factor_type === 'totp');
  const verifiedFactor = totpFactors.find(factor => factor.status === 'verified');
  if (verifiedFactor) return { step: 'mfa_verify', factorId: verifiedFactor.id, qrCodeUrl: null, secret: null };

  // An abandoned setup keeps its friendly name taken and would make the new enrolment fail.
  for (const factor of totpFactors) {
    const { error } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
    if (error) throw error;
  }

  const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'Kvartals',
    friendlyName: email
  });
  if (enrollError) throw enrollError;
  return { step: 'mfa_setup', factorId: enrolled.id, qrCodeUrl: enrolled.totp.uri, secret: enrolled.totp.secret };
}

let pendingChallenge: Promise<MfaChallenge> | null = null;

/** Simultaneous callers share one request, so they never enrol two factors. */
function prepareMfaChallenge(email: string): Promise<MfaChallenge> {
  pendingChallenge ??= createMfaChallenge(email).finally(() => { pendingChallenge = null; });
  return pendingChallenge;
}

/** Returns null when the account is not an admin; that session is already closed. */
export async function signInAdmin(email: string, password: string): Promise<MfaChallenge | null> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!isAdminRole(data.user?.app_metadata?.role)) {
    await signOutAdmin();
    return null;
  }
  return prepareMfaChallenge(email);
}

/** For an admin who has passed the password step but not MFA; otherwise null. */
export async function resumeMfaChallenge(): Promise<MfaChallenge | null> {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session || !isAdminRole(session.user.app_metadata?.role)) return null;

  const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalError) throw aalError;
  if (aal.currentLevel === 'aal2') return null;
  return prepareMfaChallenge(session.user.email ?? '');
}

export async function verifyMfaCode(factorId: string, code: string): Promise<void> {
  const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
  if (challengeError) throw challengeError;
  const { error: verifyError } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
  if (verifyError) throw verifyError;
}
