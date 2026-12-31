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
const price = (amount: number) => ({ amount, currency: 'PLN' });

it('shows the amount and the period that Stripe charges', async () => {
  invoke.mockResolvedValue({ data: { month: price(49), year: price(490) }, error: null });
  const { result } = renderHook(() => [usePlanPrice('month'), usePlanPrice('year'), usePlanPrice('free')], { wrapper });
  expect(result.current).toEqual(['', '', '']);
  await waitFor(() => expect(result.current).toEqual(['zł 49 / subscription.interval.month', 'zł 490 / subscription.interval.year', 'zł 0'].map(text => text.replace('zł ', 'zł\u00a0'))));
});

it('shows no price instead of a wrong one when the answer is incomplete', async () => {
  invoke.mockResolvedValue({ data: { month: price(49) }, error: null });
  const { result } = renderHook(() => usePlanPrice('month'), { wrapper });
  await waitFor(() => expect(invoke).toHaveBeenCalledTimes(2));
  expect(result.current).toBe('');
});
