import type { FormEvent, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useFeedbackWidget } from './useFeedbackWidget';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/features/auth/context/AuthContext', () => ({ useAuth: () => ({ session: { user: { id: 'u', email: 'u@example.org' } } }) }));
vi.mock('@/features/consent/hooks/useUserConsent', () => ({ useUserConsent: () => ({ showRodoModal: false }) }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: {
  functions: { invoke: vi.fn(async () => ({ data: { success: true }, error: null })) },
} }));

const submitEvent = { preventDefault: () => {} } as FormEvent<HTMLFormElement>;
const setup = () => {
  const client = new QueryClient();
  return renderHook(useFeedbackWidget, {
    wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
};
beforeEach(() => { vi.useFakeTimers(); sessionStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

it('does not close or wipe a new message started after the thank-you screen was dismissed', async () => {
  const { result } = setup();
  act(() => result.current.toggleModal());
  act(() => result.current.updateMessage('First'));
  act(() => result.current.handleSubmit(submitEvent));
  await pass(50);
  expect(result.current.sent).toBe(true);
  act(() => result.current.toggleModal());
  await pass(500);
  act(() => result.current.toggleModal());
  expect(result.current.sent).toBe(false);
  act(() => result.current.updateMessage('Second'));
  await pass(5000);
  expect(result.current).toMatchObject({ isOpen: true, isClosing: false });
  expect(result.current.formData.message).toBe('Second');
});

it('closes itself after showing the thank-you screen', async () => {
  const { result } = setup();
  act(() => result.current.toggleModal());
  act(() => result.current.updateMessage('First'));
  act(() => result.current.handleSubmit(submitEvent));
  await pass(50);
  await pass(3000);
  await pass(400);
  expect(result.current).toMatchObject({ isOpen: false, sent: false });
  expect(result.current.formData.message).toBe('');
});

it('still works when the browser blocks session storage', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
  const { result } = setup();
  await pass(5000);
  expect(result.current.showHint).toBe(true);
});
