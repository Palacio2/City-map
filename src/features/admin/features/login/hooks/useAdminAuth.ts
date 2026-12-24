import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { takeSessionExpired } from '@/shared/api/authStorage';
import { adminAuthApi } from '@/shared/api/adminAuthApi';
import { signOutAdmin } from '@/features/admin/core/api/adminSessionApi';
import { mapSupabaseError } from '@/shared/utils/errorHandler';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { resumeMfaChallenge, signInAdmin, verifyMfaCode } from '../api/adminLoginApi';
import type { AuthStep, MfaChallenge } from '../types';

const authErrorCode = (error: unknown) => (error as { code?: unknown } | null)?.code;

export function useAdminAuth() {
  const { t } = useTranslation('db');
  const { adminLogin } = useAdmin();
  const [step, setStep] = useState<AuthStep>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(() => takeSessionExpired() ? t('auth.errors.session_expired') : null);

  const startMfa = useCallback((challenge: MfaChallenge) => {
    setFactorId(challenge.factorId);
    setQrCodeUrl(challenge.qrCodeUrl);
    setSecret(challenge.secret);
    setStep(challenge.step);
  }, []);

  // The account providers above remount this screen when the password step signs the user in,
  // so the second step is restored from the session.
  useEffect(() => {
    let active = true;
    resumeMfaChallenge()
      .then(challenge => { if (active && challenge) startMfa(challenge); })
      .catch(err => console.error('Failed to resume admin MFA', err))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [startMfa]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const challenge = await signInAdmin(email, password);
      if (challenge) startMfa(challenge);
      else setError(t('admin_login.access_denied'));
    } catch (err: unknown) {
      setError(authErrorCode(err) === 'invalid_credentials' ? t('auth.errors.login_failed') : mapSupabaseError(err, t, t('admin_login.auth_error')));
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!factorId) throw new Error('Missing factorId');
      await verifyMfaCode(factorId, mfaCode);
      await adminAuthApi.insertAuthLog().catch(e => console.error('Failed to log auth', e));

      // Активуємо адмін-сесію (очищаємо прапорець виходу)
      adminLogin();
    } catch (err: unknown) {
      const code = authErrorCode(err);
      if (code === 'mfa_verification_failed') setError(t('admin_login.invalid_code'));
      else if (code === 'mfa_challenge_expired') setError(t('admin_login.code_expired'));
      else setError(mapSupabaseError(err, t, t('admin_login.auth_error')));
      setMfaCode('');
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = async () => {
    await signOutAdmin();
    window.location.reload();
  };

  return {
    step,
    email,
    setEmail,
    password,
    setPassword,
    mfaCode,
    setMfaCode,
    qrCodeUrl,
    secret,
    loading,
    error,
    handleLoginSubmit,
    handleMfaSubmit,
    handleRestart
  };
}
