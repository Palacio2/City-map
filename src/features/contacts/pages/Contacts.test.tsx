import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Contacts from './Contacts';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }), Trans: () => null }));
vi.mock('@/shared/seo/SeoMeta', () => ({ default: () => null }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: {} }));

let options: Record<string, (value?: string) => void>;
beforeEach(() => {
  vi.stubEnv('VITE_CONTACT_TURNSTILE_SITE_KEY', 'fixture-site-key');
  window.turnstile = { render: vi.fn((_container, value) => { options = value as typeof options; return 'widget'; }), remove: vi.fn() };
});
afterEach(() => { cleanup(); delete window.turnstile; vi.unstubAllEnvs(); });

it('explains why sending is blocked when verification fails, and recovers with a token', async () => {
  render(<MemoryRouter><Contacts /></MemoryRouter>);
  await waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  expect(screen.queryByText('contacts.errors.generic')).not.toBeInTheDocument();
  act(() => options['error-callback']());
  expect(screen.getByText('contacts.errors.generic')).toBeInTheDocument();
  act(() => options.callback('token'));
  expect(screen.queryByText('contacts.errors.generic')).not.toBeInTheDocument();
});
