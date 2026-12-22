import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AuthCallback from '../pages/AuthCallback';
import { rememberReturnPath } from '../utils/returnPath';

const auth = vi.hoisted(() => ({ notify: (_event: string, _session: unknown) => {} }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('../api/authApi', () => ({
  subscribeToAuthChanges: (listener: typeof auth.notify) => { auth.notify = listener; return () => {}; },
}));

const open = () => render(
  <MemoryRouter initialEntries={['/auth/callback']}>
    <Routes>
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/favorites" element={<p>favorites</p>} />
      <Route path="/" element={<p>home</p>} />
    </Routes>
  </MemoryRouter>
);
beforeEach(() => { window.sessionStorage.clear(); window.history.replaceState(null, '', '/auth/callback'); });
afterEach(cleanup);

it('explains an expired link instead of silently opening the home page', () => {
  window.history.replaceState(null, '', '/auth/callback#error=access_denied&error_code=otp_expired');
  open();
  expect(screen.getByRole('alert')).toHaveTextContent('auth.callback.link_failed');
});
it('returns to the page that required sign-in, even when several events arrive', () => {
  rememberReturnPath('/favorites');
  open();
  act(() => { auth.notify('INITIAL_SESSION', {}); auth.notify('SIGNED_IN', {}); });
  expect(screen.getByText('favorites')).toBeInTheDocument();
});
