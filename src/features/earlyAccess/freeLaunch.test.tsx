import type { ReactNode } from 'react';
import { fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { useSubscriptionState } from '@/features/subscription/hooks/useSubscriptionState';
import { EarlyAccessForm } from './components/EarlyAccessForm';

const mocks = vi.hoisted(() => ({ edgeRes: vi.fn(), status: vi.fn() }));
vi.mock('@shared/siteConfig', async original => ({ ...await original<object>(), PAYMENTS_ENABLED: false }));
vi.mock('@/shared/api/edgeClient', () => ({ edgeRes: mocks.edgeRes }));
vi.mock('@/features/auth/context/useAuth', () => ({ useAuth: () => ({ user: { email: 'me@example.pl' } }) }));
vi.mock('@/features/subscription/api/subscriptionRealtime', () => ({ subscribeToSubscriptionChanges: () => () => undefined }));
vi.mock('@/features/subscription/api/subscriptionApi', () => ({
  FREE_PLAN_DATA: { plan: 'free', expiresAt: null }, fetchSubscriptionStatus: mocks.status,
}));
vi.mock('@/features/subscription/api/planPricesApi', () => ({ fetchPlanPrices: async () => ({ month: { amount: 49, currency: 'PLN' }, year: { amount: 490, currency: 'PLN' } }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'pl' } }) }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider></MemoryRouter>
);
beforeEach(() => { vi.clearAllMocks(); mocks.status.mockRejectedValue(new Error('billing unavailable')); });

it('opens every feature to a signed-in user even when billing is unavailable', () => {
  const { result } = renderHook(() => useSubscriptionState('A'), { wrapper });
  expect(result.current).toMatchObject({ isLoading: false, isGuest: false, isRealtor: true });
});
it('keeps the preview for visitors without an account', () => {
  const { result } = renderHook(() => useSubscriptionState(undefined), { wrapper });
  expect(result.current).toMatchObject({ isGuest: true, isRealtor: false });
});
it('sends the email only after consent and confirms it', async () => {
  mocks.edgeRes.mockResolvedValue({ success: true });
  render(<EarlyAccessForm />, { wrapper });
  expect(screen.getByLabelText('early_access.email')).toHaveValue('me@example.pl');
  expect(await screen.findByText(/49.*interval\.month · .*490.*interval\.year/)).toBeInTheDocument();
  const submit = screen.getByRole('button', { name: 'early_access.submit' });
  expect(submit).toBeDisabled();
  fireEvent.click(screen.getByLabelText(/early_access.consent/));
  fireEvent.click(screen.getByLabelText('subscription.plans.realtor.name'));
  fireEvent.click(submit);
  expect(await screen.findByRole('status')).toHaveTextContent('early_access.success_title');
  expect(mocks.edgeRes).toHaveBeenCalledWith('join-early-access', {
    email: 'me@example.pl', plan: 'realtor', note: '', language: 'pl', website: '', consent_accepted: true,
  });
});
it('shows a failure and keeps the answers', async () => {
  mocks.edgeRes.mockRejectedValue(new Error('offline'));
  render(<EarlyAccessForm />, { wrapper });
  fireEvent.change(screen.getByLabelText('early_access.note'), { target: { value: 'More cities' } });
  fireEvent.click(screen.getByLabelText(/early_access.consent/));
  fireEvent.click(screen.getByRole('button', { name: 'early_access.submit' }));
  await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
  expect(screen.getByLabelText('early_access.note')).toHaveValue('More cities');
});
