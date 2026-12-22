import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { usePlanPrice } from './usePlanPrice';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { functions: { invoke } } }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en' } }) }));

const wrapper = ({ children }: { children: ReactNode }) =>
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;
const price = (amount: number, interval = 'month') => ({ amount, currency: 'EUR', interval });

it('shows the amount and the period that Stripe charges', async () => {
  invoke.mockResolvedValue({ data: { weekly: price(2.99, 'week'), premium: price(8.99), realtor: price(29) }, error: null });
  const { result } = renderHook(() => [usePlanPrice('weekly'), usePlanPrice('realtor'), usePlanPrice('free')], { wrapper });
  expect(result.current).toEqual(['', '', '']);
  await waitFor(() => expect(result.current).toEqual(['€2.99 / subscription.interval.week', '€29 / subscription.interval.month', '€0']));
});

it('shows no price instead of a wrong one when the answer is incomplete', async () => {
  invoke.mockResolvedValue({ data: { premium: price(8.99) }, error: null });
  const { result } = renderHook(() => usePlanPrice('premium'), { wrapper });
  await waitFor(() => expect(invoke).toHaveBeenCalledTimes(2));
  expect(result.current).toBe('');
});
