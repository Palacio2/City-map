import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { FormEvent, ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { useTranslationsManager } from './useTranslationsManager';

const api = vi.hoisted(() => ({ getAll: vi.fn(), update: vi.fn() }));
vi.mock('../api/adminTranslationsApi', () => ({ adminTranslationsApi: api }));
vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return { useTranslation: () => ({ t }) };
});
vi.mock('@/features/admin/core/hooks/useActionLogger', () => ({
  useActionLogger: () => ({ withLogging: (_name: string, run: () => Promise<unknown>) => run() }),
}));

it('refreshes the texts of the admin interface after an edit', async () => {
  const row = { translation_key: 'common.save', uk: 'Зберегти', pl: 'Zapisz', en: 'Save' };
  api.getAll.mockResolvedValue([row]);
  api.update.mockResolvedValue({ success: true });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['dbTranslations'], [row]);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const { result } = renderHook(() => useTranslationsManager(), { wrapper });
  await waitFor(() => expect(result.current.translations).toHaveLength(1));
  act(() => result.current.handleEdit(row));
  await act(() => result.current.handleSubmit({ preventDefault: () => {} } as FormEvent));
  expect(client.getQueryState(['dbTranslations'])?.isInvalidated).toBe(true);
});
