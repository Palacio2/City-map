import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { DistrictsMap } from './DistrictsMap';
import type { DistrictsMapProps } from '../types';

vi.mock('@/features/subscription/context/SubscriptionContext', () => ({ useSubscription: () => ({ isFree: false }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const show = (path: string, props: Partial<DistrictsMapProps> = {}) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="map/:country/:city" element={<DistrictsMap districts={[]} onDistrictClick={vi.fn()} {...props} />} />
    </Routes>
  </MemoryRouter>
);

it('does not decode the city name twice', () => {
  show('/map/Poland/100%25');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('100%, Poland');
});

it('does not blame filters that have been switched off for an empty city', () => {
  show('/map/Poland/Warsaw', { selectedFilters: { transport: { bus: undefined }, security: { crime_level: 'any' } } });
  expect(screen.getByText('district.status.no_data_title')).toBeInTheDocument();
});
