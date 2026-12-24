import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import FiltersPanel from './FiltersPanel';
import type { Filters } from '../types';

const access = vi.hoisted(() => ({ isFree: false, isRealtor: false }));
const config = vi.hoisted((): DynamicDistrictConfig => ({
  transport: {
    key: 'transport', labelKey: 'transport', icon: 'T', isPremium: false, ratingDbKey: 'transport_rating',
    fields: ['a', 'b', 'c', 'd'].map(key => ({ key, dbKey: key, type: 'boolean' as const })),
  },
  security: {
    key: 'security', labelKey: 'security', icon: 'S', isPremium: false, ratingDbKey: 'security_rating',
    fields: [{ key: 'crime_level', dbKey: 'crime_level', type: 'crimeLevel' }],
  },
}));
vi.mock('@/features/subscription/context/useSubscription', () => ({ useSubscription: () => access }));
vi.mock('@/shared/hooks/useFiltersConfig', () => ({ useFiltersConfig: () => ({ config, isLoading: false, error: null }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const onChange = vi.fn();
function Harness({ initial }: { initial: Filters }) {
  const [filters, setFilters] = useState(initial);
  return <FiltersPanel selectedFilters={filters} onFiltersChange={next => { onChange(next); setFilters(next); }} />;
}

beforeEach(() => {
  access.isFree = false;
  onChange.mockReset();
});

it('does not count the "any" crime level as an active filter', () => {
  render(<Harness initial={{}} />);
  const select = screen.getByRole('combobox', { name: 'common.fields.crime_level' });
  const toggle = screen.getAllByRole('button')[0];
  fireEvent.change(select, { target: { value: 'low' } });
  expect(toggle).toHaveTextContent('filter.panel.title1');
  fireEvent.change(select, { target: { value: 'any' } });
  expect(toggle.textContent).toBe('filter.panel.title');
});

it('lets a free user over the limit remove filters but not add them', () => {
  access.isFree = true;
  render(<Harness initial={{ transport: { a: true, b: true, c: true, d: true } }} />);
  fireEvent.click(screen.getByRole('switch', { name: 'common.fields.a' }));
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('switch', { name: 'common.fields.a' })).not.toBeChecked();
  fireEvent.click(screen.getByRole('switch', { name: 'common.fields.a' }));
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('status')).toHaveTextContent('filter.panel.limit_reached');
});

it('keeps the first of two quick changes while the address is still being updated', () => {
  render(<FiltersPanel selectedFilters={{}} onFiltersChange={onChange} />);
  fireEvent.click(screen.getByRole('switch', { name: 'common.fields.a' }));
  fireEvent.click(screen.getByRole('switch', { name: 'common.fields.b' }));
  expect(onChange).toHaveBeenLastCalledWith({ transport: { a: true, b: true } });
});
