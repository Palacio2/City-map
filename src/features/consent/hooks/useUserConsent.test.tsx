import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { LEGAL_VERSION } from '@shared/siteConfig';
import { beforeEach, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { useUserConsent } from './useUserConsent';

const { auth, db } = vi.hoisted(() => ({
  auth: { user: null as unknown, isAuthenticated: true, isLoading: false, signOut: vi.fn() },
  db: { read: vi.fn(), accept: vi.fn() },
}));
vi.mock('@/features/auth/context/useAuth', () => ({ useAuth: () => auth }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: {
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: db.read }) }) }),
  rpc: db.accept,
} }));

let client: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) =>
  <QueryClientProvider client={client}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  auth.user = { id: 'user-1', user_metadata: {} };
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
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
  db.accept.mockResolvedValue({ error: new Error('unavailable') });
  const { result } = renderHook(useUserConsent, { wrapper });
  await waitFor(() => expect(result.current.showRodoModal).toBe(true));
  await act(async () => { await expect(result.current.handleAcceptRodo()).rejects.toThrow('unavailable'); });
  expect(result.current.showRodoModal).toBe(true);
  expect(localStorage.getItem(STORAGE_KEYS.RODO_ACCEPTED)).toBeNull();

  db.accept.mockResolvedValue({ error: null });
  await act(async () => { await result.current.handleAcceptRodo(); });
  await waitFor(() => expect(result.current.hasConsent).toBe(true));
  expect(localStorage.getItem(STORAGE_KEYS.RODO_ACCEPTED)).toBe('true');
});

it('asks the server once for all callers and shows the answer to all of them', async () => {
  db.read.mockResolvedValue({ data: { is_terms_accepted: false, terms_version: null }, error: null });
  db.accept.mockResolvedValue({ error: null });
  const { result } = renderHook(() => [useUserConsent(), useUserConsent(), useUserConsent()], { wrapper });
  await waitFor(() => expect(result.current[0].showRodoModal).toBe(true));
  expect(db.read).toHaveBeenCalledOnce();
  await act(async () => { await result.current[0].handleAcceptRodo(); });
  expect(db.accept).toHaveBeenCalledWith('accept_terms', { p_version: LEGAL_VERSION });
  await waitFor(() => expect(result.current.map(item => item.hasConsent)).toEqual([true, true, true]));
});

it('asks again when the terms have a new edition', async () => {
  db.read.mockResolvedValue({ data: { is_terms_accepted: true, terms_version: '2020-01-01' }, error: null });
  const { result } = renderHook(useUserConsent, { wrapper });
  await waitFor(() => expect(result.current.showRodoModal).toBe(true));
});

it('reports a sign-out that failed after a refusal', async () => {
  db.read.mockResolvedValue({ data: null, error: null });
  auth.signOut.mockRejectedValue(new Error('offline'));
  const { result } = renderHook(useUserConsent, { wrapper });
  await waitFor(() => expect(result.current.showRodoModal).toBe(true));
  await expect(result.current.handleDeclineRodo()).rejects.toThrow('offline');
});
