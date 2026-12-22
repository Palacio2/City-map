import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import ProfilePage from './ProfilePage';

const state = vi.hoisted(() => ({ profile: undefined as unknown, isLoading: false, isError: true }));
const signOut = vi.hoisted(() => vi.fn());
vi.mock('../hooks/useProfile', () => ({ useProfile: () => state }));
vi.mock('@/features/auth/context/useAuth', () => ({ useAuth: () => ({ signOut }) }));
vi.mock('@/features/subscription/context/useSubscription', () => ({ useSubscription: () => ({ subscription: { plan: 'free' } }) }));
vi.mock('@/shared/seo/SeoMeta', () => ({ default: () => null }));
vi.mock('../components/ProfileHeader', () => ({ ProfileHeader: () => <div>Profile header</div> }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'uk' } }),
}));
beforeEach(() => { state.profile = undefined; signOut.mockReset(); });

const mount = () => render(<MemoryRouter><ProfilePage /></MemoryRouter>);

it('tells the user when signing out fails', async () => {
  signOut.mockRejectedValue(new Error('Failed to fetch'));
  mount();
  fireEvent.click(screen.getByRole('button', { name: 'header.logout' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('profile.errors.network_error');
});

it('keeps the loaded profile on screen when a background refresh fails', () => {
  state.profile = { id: 'A' };
  mount();
  expect(screen.getByText('Profile header')).toBeInTheDocument();
});
