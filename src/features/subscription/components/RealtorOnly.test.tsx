import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { RealtorOnly } from './RealtorOnly';

let state = { isRealtor: false };
vi.mock('../context/useSubscription', () => ({ useSubscription: () => state }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const mount = () => render(
  <MemoryRouter>
    <Routes>
      <Route path="/" element={<RealtorOnly>secret</RealtorOnly>} />
      <Route path="/subscription" element="plans" />
    </Routes>
  </MemoryRouter>
);

it.each([true, false])('shows the tool only with the realtor plan (%s)', isRealtor => {
  state = { isRealtor };
  mount();
  expect(screen.queryByText('secret') !== null).toBe(isRealtor);
  expect(screen.queryByRole('button') === null).toBe(isRealtor);
});

it.each(['Enter', ' '])('opens the plans from the keyboard with "%s"', key => {
  state = { isRealtor: false };
  mount();
  const lock = screen.getByRole('button', { name: 'subscription.required' });
  expect(lock).toHaveAttribute('tabindex', '0');
  fireEvent.keyDown(lock, { key });
  expect(screen.getByText('plans')).toBeInTheDocument();
});
