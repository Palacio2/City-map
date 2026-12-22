import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import AdminRoute from './AdminRoute';

const auth = vi.hoisted(() => ({ isAuthenticated: false, isLoading: false, user: null as unknown }));
vi.mock('@/features/auth/context/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { auth: {
  getSession: async () => ({ data: { session: { user: auth.user } } }),
} } }));

const tree = () => (
  <MemoryRouter initialEntries={['/admin']}>
    <Routes>
      <Route path="/admin" element={<AdminRoute><div>Admin panel</div></AdminRoute>} />
      <Route path="/" element={<div>Home</div>} />
    </Routes>
  </MemoryRouter>
);

it('keeps an administrator on the panel after signing in there', async () => {
  const view = render(tree());
  expect(await screen.findByText('Admin panel')).toBeInTheDocument();
  Object.assign(auth, { isAuthenticated: true, user: { id: 'a', app_metadata: { role: 'admin' } } });
  view.rerender(tree());
  expect(screen.getByText('Admin panel')).toBeInTheDocument();
});

it('sends a signed-in user without an admin role home', async () => {
  Object.assign(auth, { isAuthenticated: true, user: { id: 'u', app_metadata: {} } });
  render(tree());
  expect(await screen.findByText('Home')).toBeInTheDocument();
  expect(screen.queryByText('Admin panel')).not.toBeInTheDocument();
});
