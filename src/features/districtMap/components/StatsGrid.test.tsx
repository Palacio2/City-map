import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { TransformedFilterData } from '@/shared/utils/dataTransformers';
import { StatsGrid } from './StatsGrid';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }) }));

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
