import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { useUserConsent } from './useUserConsent';

const { auth, db, updateUser } = vi.hoisted(() => ({
  auth: { user: null as unknown, isAuthenticated: true, isLoading: false, signOut: vi.fn() },
  db: { read: vi.fn(), upsert: vi.fn() },
  updateUser: vi.fn(),
}));
vi.mock('@/features/auth/context/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: {
  auth: { getSession: async () => ({ data: { session: { user: { id: 'user-1' } } } }), updateUser },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: db.read }) }), upsert: db.upsert }),
} }));

const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter>{children}</MemoryRouter>;
beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  auth.user = { id: 'user-1', user_metadata: {} };
  updateUser.mockResolvedValue({ data: {}, error: null });
});

it('asks for consent even when the user object changes during the check', async () => {
  let finishFirst!: (value: unknown) => void;
  db.read.mockReturnValueOnce(new Promise(resolve => { finishFirst = resolve; }))
    .mockResolvedValue({ data: { is_terms_accepted: false }, error: null });
  const { result, rerender } = renderHook(useUserConsent, { wrapper });
  await waitFor(() => expect(db.read).toHaveBeenCalledOnce());
  auth.user = { id: 'user-1', user_metadata: { refreshed: true } };
  rerender();
  await act(async () => { finishFirst({ data: { is_terms_accepted: false }, error: null }); });
  await waitFor(() => expect(result.current.showRodoModal).toBe(true));
});

it('keeps the dialog open and reports the failure when consent is not saved', async () => {
  db.read.mockResolvedValue({ data: null, error: null });
  db.upsert.mockResolvedValue({ error: new Error('unavailable') });
  const { result } = renderHook(useUserConsent, { wrapper });
  await waitFor(() => expect(result.current.showRodoModal).toBe(true));
  await act(async () => { await expect(result.current.handleAcceptRodo()).rejects.toThrow('unavailable'); });
  expect(result.current.showRodoModal).toBe(true);
  expect(localStorage.getItem(STORAGE_KEYS.RODO_ACCEPTED)).toBeNull();

  db.upsert.mockResolvedValue({ error: null });
  await act(async () => { await result.current.handleAcceptRodo(); });
  expect(result.current.hasConsent).toBe(true);
  expect(localStorage.getItem(STORAGE_KEYS.RODO_ACCEPTED)).toBe('true');
});
