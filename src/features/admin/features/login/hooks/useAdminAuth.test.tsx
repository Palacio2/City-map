import { useState, type FormEvent } from 'react';
import { act, cleanup, renderHook, screen, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAdminAuth } from './useAdminAuth';

const auth = vi.hoisted(() => ({
  getSession: vi.fn(), signInWithPassword: vi.fn(), signOut: vi.fn(),
  mfa: { challenge: vi.fn(), verify: vi.fn(), listFactors: vi.fn(), unenroll: vi.fn(), enroll: vi.fn(), getAuthenticatorAssuranceLevel: vi.fn() },
}));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { auth } }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const submit = { preventDefault: () => {} } as FormEvent;
const user = (role: string) => ({ id: 'u1', email: 'a@b.c', app_metadata: { role } });
/** Same shape as the SDK: `totp` lists verified factors only. */
const factors = (all: { id: string; status: string }[]) => ({
  data: { all: all.map(f => ({ ...f, factor_type: 'totp' })), totp: all.filter(f => f.status === 'verified') }, error: null,
});

describe('useAdminAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    auth.signInWithPassword.mockResolvedValue({ data: { user: user('admin') }, error: null });
    auth.signOut.mockResolvedValue({ error: null });
    auth.mfa.getAuthenticatorAssuranceLevel.mockResolvedValue({ data: { currentLevel: 'aal1' }, error: null });
    auth.mfa.listFactors.mockResolvedValue(factors([{ id: 'f1', status: 'verified' }]));
    auth.mfa.unenroll.mockResolvedValue({ data: {}, error: null });
    auth.mfa.enroll.mockResolvedValue({ data: { id: 'new', totp: { uri: 'otpauth://x', secret: 'KEY' } }, error: null });
  });
  afterEach(cleanup);

  const renderReady = async () => {
    const { result } = renderHook(() => useAdminAuth());
    await waitFor(() => expect(result.current.loading).toBe(false));
    return result;
  };

  it('asks for the MFA code after the login screen is remounted by the new session', async () => {
    let remount!: () => void;
    let current!: ReturnType<typeof useAdminAuth>;
    function Screen() {
      current = useAdminAuth();
      return <p>{current.step}</p>;
    }
    function App() {
      const [key, setKey] = useState(0);
      remount = () => setKey(k => k + 1);
      return <Screen key={key} />;
    }
    render(<App />);
    await waitFor(() => expect(current.loading).toBe(false));
    auth.signInWithPassword.mockImplementation(async () => {
      auth.getSession.mockResolvedValue({ data: { session: { user: user('admin') } }, error: null });
      remount();
      return { data: { user: user('admin') }, error: null };
    });

    await act(async () => { await current.handleLoginSubmit(submit); });
    expect(await screen.findByText('mfa_verify')).toBeInTheDocument();
  });

  it('removes an abandoned MFA setup before starting a new one', async () => {
    auth.mfa.listFactors.mockResolvedValue(factors([{ id: 'abandoned', status: 'unverified' }]));
    const result = await renderReady();
    await act(async () => { await result.current.handleLoginSubmit(submit); });
    expect(auth.mfa.unenroll).toHaveBeenCalledExactlyOnceWith({ factorId: 'abandoned' });
    expect(result.current.step).toBe('mfa_setup');
    expect(result.current.qrCodeUrl).toBe('otpauth://x');
    expect(result.current.secret).toBe('KEY');
  });

  it.each([
    [Object.assign(new Error('Invalid TOTP code entered'), { code: 'mfa_verification_failed' }), 'admin_login.invalid_code'],
    [Object.assign(new Error('MFA challenge expired'), { code: 'mfa_challenge_expired' }), 'admin_login.code_expired'],
    [new TypeError('Failed to fetch'), 'profile.errors.network_error'],
  ])('explains why the code was not accepted: %s', async (error, message) => {
    auth.mfa.challenge.mockResolvedValue({ data: { id: 'c1' }, error: null });
    auth.mfa.verify.mockResolvedValue({ data: null, error });
    const result = await renderReady();
    await act(async () => { await result.current.handleLoginSubmit(submit); });
    await act(async () => { await result.current.handleMfaSubmit(submit); });
    expect(result.current.error).toBe(message);
  });

  it('signs out an account without an admin role', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: user('user') }, error: null });
    const result = await renderReady();
    await act(async () => { await result.current.handleLoginSubmit(submit); });
    expect(auth.signOut).toHaveBeenCalled();
    expect(result.current.error).toBe('admin_login.access_denied');
    expect(result.current.step).toBe('credentials');
  });

  it('leaves the session of a regular site user alone', async () => {
    auth.getSession.mockResolvedValue({ data: { session: { user: user('user') } }, error: null });
    const result = await renderReady();
    expect(result.current.step).toBe('credentials');
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(auth.mfa.enroll).not.toHaveBeenCalled();
  });
});
