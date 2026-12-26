import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Contacts from './Contacts';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }), Trans: () => null }));
vi.mock('@/shared/seo/SeoMeta', () => ({ default: () => null }));
const mocks = vi.hoisted(() => ({ captcha: true, edgeRes: vi.fn() }));
vi.mock('@shared/siteConfig', async original => ({ ...await original<object>(), get CONTACT_CAPTCHA_ENABLED() { return mocks.captcha; } }));
vi.mock('@/shared/api/edgeClient', () => ({ edgeRes: mocks.edgeRes, isTooManyRequests: () => false }));

let options: Record<string, (value?: string) => void>;
beforeEach(() => {
  mocks.captcha = true;
  mocks.edgeRes.mockReset();
  vi.stubEnv('VITE_CONTACT_TURNSTILE_SITE_KEY', 'fixture-site-key');
  window.turnstile = { render: vi.fn((_container, value) => { options = value as typeof options; return 'widget'; }), remove: vi.fn() };
});
afterEach(() => { cleanup(); delete window.turnstile; vi.unstubAllEnvs(); });

it('explains why sending is blocked when verification fails, and recovers with a token', async () => {
  render(<MemoryRouter><Contacts /></MemoryRouter>);
  await waitFor(() => expect(window.turnstile?.render).toHaveBeenCalled());
  expect(screen.queryByText('contacts.errors.generic')).not.toBeInTheDocument();
  act(() => options['error-callback']());
  // An untouched page does not greet people with an error.
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox'));
  expect(screen.getByRole('alert')).toHaveTextContent('contacts.errors.check_failed');
  act(() => options.callback('token'));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('sends a message without the captcha and shows an error only after a failed attempt', async () => {
  mocks.captcha = false;
  render(<MemoryRouter><Contacts /></MemoryRouter>);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(window.turnstile?.render).not.toHaveBeenCalled();
  const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  type('contacts.form.name.label', 'Oleh');
  type('contacts.form.email.label', 'me@example.invalid');
  type('contacts.form.message.label', 'A message for the team');
  const submit = screen.getByRole('button', { name: 'contacts.buttons.submit' });
  expect(submit).toBeDisabled();
  fireEvent.click(screen.getByRole('checkbox'));

  mocks.edgeRes.mockRejectedValueOnce(new Error('offline'));
  fireEvent.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent('contacts.errors.generic');
  expect(screen.getByLabelText('contacts.form.message.label')).toHaveValue('A message for the team');

  mocks.edgeRes.mockResolvedValueOnce({ success: true });
  fireEvent.click(submit);
  await waitFor(() => expect(screen.queryByLabelText('contacts.form.message.label')).not.toBeInTheDocument());
  expect(mocks.edgeRes).toHaveBeenLastCalledWith('submit-contact-form', {
    name: 'Oleh', email: 'me@example.invalid', message: 'A message for the team', consent_accepted: true, website: '', type: 'contact',
  });
});
