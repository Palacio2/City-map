import { configure, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { fetchDistrictsWithFilters } from '@/shared/api/districtsApi';
import type * as ComparisonHook from '../hooks/useDistrictComparison';
import DistrictComparisonPage from './DistrictComparisonPage';

// Rendering the whole page can exceed the default second on a busy machine.
configure({ asyncUtilTimeout: 4000 });
const t = (key: string) => key;
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t, i18n: { language: 'en' } }) }));
vi.mock('@/shared/hooks/useGoBack', () => ({ useGoBack: () => vi.fn() }));
vi.mock('@/shared/ui/Loader', () => ({ default: () => null }));
vi.mock('@/features/reportBrand/components/ExportSettingsModal', () => ({ default: () => null }));
vi.mock('../hooks/useDistrictComparison', () => ({
  PDF_CONTAINER_ID: 'report',
  useDistrictComparison: () => ({
    config: {}, selectedDistricts: ['a', 'b', 'c', 'd'].map(id => ({ id, name: id, city: 'City', country: 'Country' })),
    displayDistricts: [], isModalOpen: true,
  }) as unknown as ReturnType<typeof ComparisonHook.useDistrictComparison>,
}));
vi.mock('@/features/locationSelect/api/cityCountryApi', () => ({
  fetchCountries: vi.fn(async () => [{ value: 'Country' }]), fetchCitiesByCountry: vi.fn(async () => [{ value: 'City' }]),
}));
vi.mock('@/shared/api/districtsApi', () => ({ fetchDistrictsWithFilters: vi.fn() }));
vi.mock('@/shared/ui/CustomSelect', () => ({ CustomSelect: ({ onChange, options }: {
  onChange: (value: string) => void; options: { value: string; label: string }[];
}) => <>{options.map(o => <button key={o.value} type="button" onClick={() => onChange(o.value)}>{o.label}</button>)}</> }));

it('allows replacing a full selection and still limits the new one', async () => {
  vi.stubGlobal('alert', vi.fn());
  vi.mocked(fetchDistrictsWithFilters).mockResolvedValue(['v', 'w', 'x', 'y', 'z'].map(id => ({ id, name: id })));
  render(<DistrictComparisonPage />);
  fireEvent.click(await screen.findByRole('button', { name: 'Country' }));
  fireEvent.click(await screen.findByRole('button', { name: 'City' }));
  for (const name of ['v', 'w', 'x', 'y']) fireEvent.click(await screen.findByRole('button', { name }));
  expect(alert).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'z' }));
  expect(alert).toHaveBeenCalledTimes(1);
  vi.unstubAllGlobals();
});
