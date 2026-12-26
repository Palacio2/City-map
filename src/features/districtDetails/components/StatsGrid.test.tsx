import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { TransformedFilterData } from '@/shared/types/district.types';
import { StatsGrid } from './StatsGrid';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }) }));
vi.mock('@shared/siteConfig', async original => ({ ...await original<object>(), HIDDEN_RATINGS: ['security'] }));

it('shows a percent sign for percentage fields, which have no unit translation', () => {
  const filterData = {
    general: {},
    ecology: { key: 'ecology', rating: 6, icon: '', fields: {
      green_spaces_percent: { key: 'green_spaces_percent', value: 0, type: 'number' },
      bike_lanes_km: { key: 'bike_lanes_km', value: 3, type: 'number' },
    } },
  } as unknown as TransformedFilterData;
  render(<StatsGrid filterData={filterData} />);
  expect(screen.getByText('0 %')).toBeInTheDocument();
  expect(screen.getByText('3 common.units.km')).toBeInTheDocument();
});

it('shows an area without fractions of a metre', () => {
  const filterData = { general: { key: 'general', rating: 0, icon: '', fields: {
    residential_area_sqm: { key: 'residential_area_sqm', value: 180310.089, type: 'number' },
  } } } as unknown as TransformedFilterData;
  render(<StatsGrid filterData={filterData} />);
  expect(screen.getByText(/^180.310 common\.units\.sqm$/)).toBeInTheDocument();
});

it('a hidden or missing rating leaves no badge, while the counts are shown', () => {
  const category = (key: string, field: string, value: number, rating = 0) => ({ key, rating, icon: '', fields: { [field]: { key: field, value, type: 'number' } } });
  const show = (data: object) => render(<StatsGrid filterData={data as TransformedFilterData} />);
  const { unmount } = show({ security: category('security', 'cctv_count', 30, 2.7) });
  expect(screen.getByText('30')).toBeInTheDocument();
  expect(screen.queryByText('2.7')).not.toBeInTheDocument();
  unmount();
  show({ economics: category('economics', 'average_salary', 12), transport: category('transport', 'bus_stops_count', 5, 7.5) });
  expect(screen.getByText('7.5')).toBeInTheDocument();
  expect(screen.queryByText('0.0')).not.toBeInTheDocument();
  expect(screen.queryByText('district.status.na')).not.toBeInTheDocument();
});
