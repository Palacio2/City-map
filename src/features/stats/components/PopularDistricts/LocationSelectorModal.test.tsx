import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, it, expect, afterEach } from 'vitest';
import LocationSelectorModal from './LocationSelectorModal';
import { fetchDistrictsWithFilters } from '@/shared/api/districtsApi';
import { fetchCountries, fetchCitiesByCountry } from '@/features/locationSelect/api/cityCountryApi';

const t = (key: string) => key;
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t }) }));
vi.mock('@/features/locationSelect/api/cityCountryApi', () => ({
  fetchCountries: vi.fn(async () => [{ value: 'Country', label: 'Country' }]),
  fetchCitiesByCountry: vi.fn(async () => [{ value: 'City', name: 'City' }]),
}));
vi.mock('@/shared/api/districtsApi', () => ({ fetchDistrictsWithFilters: vi.fn(async () => [{ id: 'district', name: 'District' }]) }));
vi.mock('@/shared/ui/CustomSelect', () => ({ CustomSelect: ({ value, onChange, options }: {
  value: string; onChange: (value: string) => void; options: { value: string; label: string }[];
}) => <select value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select> }));

it('uses the typed location responses and loads districts without passing boolean as AbortSignal', async () => {
  render(<LocationSelectorModal includeDistrict onClose={vi.fn()} onSubmit={vi.fn()} />);
  await screen.findByRole('option', { name: 'Country' });
  fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'Country' } });
  await screen.findByRole('option', { name: 'City' });
  fireEvent.change(screen.getAllByRole('combobox')[1], { target: { value: 'City' } });
  await waitFor(() => expect(fetchDistrictsWithFilters).toHaveBeenCalledWith('Country', 'City'));
  expect(await screen.findByText('District')).toBeInTheDocument();
});

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });
const select = (index: number, value: string) => fireEvent.change(screen.getAllByRole('combobox')[index], { target: { value } });
async function chooseCity() {
  await screen.findByRole('option', { name: 'Country' });
  select(0, 'Country');
  await screen.findByRole('option', { name: 'City' });
  select(1, 'City');
}

it('ignores a late city response for a country that is no longer selected', async () => {
  vi.mocked(fetchCountries).mockResolvedValueOnce(['Slow', 'Fast'].map(value => ({ value, label: value })));
  let resolveSlow!: (cities: { value: string; name: string }[]) => void;
  vi.mocked(fetchCitiesByCountry)
    .mockImplementationOnce(() => new Promise(resolve => { resolveSlow = resolve; }))
    .mockResolvedValueOnce([{ value: 'Fast city', name: 'Fast city' }]);
  render(<LocationSelectorModal onClose={vi.fn()} onSubmit={vi.fn()} />);
  await screen.findByRole('option', { name: 'Slow' });
  select(0, 'Slow'); select(0, 'Fast');
  await screen.findByRole('option', { name: 'Fast city' });
  await act(async () => { resolveSlow([{ value: 'Slow city', name: 'Slow city' }]); });
  expect(screen.queryByRole('option', { name: 'Slow city' })).toBeNull();
  expect(screen.getByRole('option', { name: 'Fast city' })).toBeInTheDocument();
});

it('reports a failed district request instead of claiming that everything is already added', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(fetchDistrictsWithFilters).mockRejectedValueOnce(new Error('Unavailable'));
  render(<LocationSelectorModal includeDistrict onClose={vi.fn()} onSubmit={vi.fn()} />);
  await chooseCity();
  expect(await screen.findByRole('alert')).toHaveTextContent('stats.errors.load_failed');
  expect(screen.queryByText('stats.status.all_added')).toBeNull();
});

it('submits the picked districts once even when the button is pressed twice', async () => {
  const onSubmit = vi.fn();
  render(<LocationSelectorModal includeDistrict onClose={vi.fn()} onSubmit={onSubmit} />);
  await chooseCity();
  fireEvent.click(await screen.findByRole('button', { name: 'District' }));
  vi.useFakeTimers();
  const submit = screen.getByRole('button', { name: /add_selected/ });
  fireEvent.click(submit); fireEvent.click(submit);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith([{ id: 'district', name: 'District', city: 'City', country: 'Country' }]);
});
