import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import type { RequireSubscriptionProps } from '../types';
import type { PlanName } from '@shared/planRules';
import { RequireSubscription } from './RequireSubscription';

let state = { isFree: true, subscription: { plan: 'free' } };
vi.mock('../context/useSubscription', () => ({ useSubscription: () => state }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const mount = (props: Omit<RequireSubscriptionProps, 'children'>) => render(
  <MemoryRouter>
    <Routes>
      <Route path="/" element={<RequireSubscription {...props}>secret</RequireSubscription>} />
      <Route path="/subscription" element="plans" />
    </Routes>
  </MemoryRouter>
);

it.each<[PlanName, Partial<RequireSubscriptionProps>, boolean]>([
  ['free', {}, true],
  ['free', { requirePremium: true }, false],
  ['free', { allowedPlans: ['realtor'] }, false],
  ['weekly', { requirePremium: true }, true],
  ['weekly', { allowedPlans: ['realtor'] }, false],
  ['realtor', { allowedPlans: ['realtor'] }, true],
])('for plan %s and rule %o shows the content: %s', (plan, rule, visible) => {
  state = { isFree: plan === 'free', subscription: { plan } };
  mount(rule);
  expect(screen.queryByText('secret') !== null).toBe(visible);
});

it.each(['Enter', ' '])('opens the plans from the keyboard with "%s"', key => {
  state = { isFree: true, subscription: { plan: 'free' } };
  mount({ allowedPlans: ['realtor'], showLockFallback: true });
  const lock = screen.getByRole('button', { name: 'subscription.required' });
  expect(lock).toHaveAttribute('tabindex', '0');
  fireEvent.keyDown(lock, { key });
  expect(screen.getByText('plans')).toBeInTheDocument();
});
