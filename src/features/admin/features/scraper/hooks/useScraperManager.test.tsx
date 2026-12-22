import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { useScraperManager } from './useScraperManager';

const api = vi.hoisted(() => ({ getRules: vi.fn(), insertRule: vi.fn(), updateRule: vi.fn(), deleteRule: vi.fn() }));
vi.mock('../api/adminScraperApi', () => ({ adminScraperApi: api }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/features/admin/core/hooks/useActionLogger', () => ({
  useActionLogger: () => ({ withLogging: (_name: string, run: () => Promise<unknown>) => run() }),
}));

it('stores the country code in the case the scraper looks up', async () => {
  api.getRules.mockResolvedValue([]);
  api.insertRule.mockResolvedValue({});
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useScraperManager(), { wrapper });
  act(() => result.current.handleInputChange({ target: { name: 'country_code', value: 'pl ', type: 'text' } } as ChangeEvent<HTMLInputElement>));
  act(() => result.current.handleSubmit({ preventDefault: () => {} } as FormEvent));
  await waitFor(() => expect(api.insertRule).toHaveBeenCalledWith(expect.objectContaining({ country_code: 'PL' })));
});
