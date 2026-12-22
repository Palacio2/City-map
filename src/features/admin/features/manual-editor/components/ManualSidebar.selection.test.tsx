import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import ManualSidebar from './ManualSidebar';

vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => ({ canDo: () => true }) }));
vi.mock('./CityMapModal', () => ({ default: () => null }));
vi.mock('@/features/admin/core/ui/EntityModal', () => ({
  default: ({ isOpen, onSubmit }: { isOpen: boolean; onSubmit: (name: string) => void }) => isOpen ? <button onClick={() => onSubmit('New')}>create</button> : null,
}));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({
  adminGeoApi: { getCountries: vi.fn(), getCities: vi.fn(), getDistricts: vi.fn(), createCountry: vi.fn(), createCity: vi.fn() },
}));

let client: QueryClient;
const setters = { setSelectedCountry: vi.fn(), setSelectedCity: vi.fn(), setSelectedDistrict: vi.fn() };
const selected = { selectedCountry: { id: 'co', name: 'Country' }, selectedCity: { id: 'ci', name: 'City' }, selectedDistrict: { id: 'di', name: 'District' } };
const renderSidebar = () => render(<QueryClientProvider client={client}><ManualSidebar {...setters} {...selected} /></QueryClientProvider>);

beforeEach(() => {
  vi.clearAllMocks();
  client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });
  vi.mocked(adminGeoApi.getCountries).mockResolvedValue([{ id: 'co', name: 'Loaded country' }]);
  vi.mocked(adminGeoApi.getCities).mockResolvedValue([]);
  vi.mocked(adminGeoApi.getDistricts).mockResolvedValue([]);
});

it('drops the district of the former city when a new city is created', async () => {
  vi.mocked(adminGeoApi.createCity).mockResolvedValue({ id: 'new', name: 'New' });
  renderSidebar();
  fireEvent.click(screen.getAllByTitle('common.add')[1]);
  fireEvent.click(screen.getByText('create'));
  await waitFor(() => expect(setters.setSelectedCity).toHaveBeenCalledWith({ id: 'new', name: 'New' }));
  expect(setters.setSelectedDistrict).toHaveBeenCalledWith(null);
});

it('drops the former city and district when a new country is created', async () => {
  vi.mocked(adminGeoApi.createCountry).mockResolvedValue({ id: 'new', name: 'New' });
  renderSidebar();
  fireEvent.click(screen.getAllByTitle('common.add')[0]);
  fireEvent.click(screen.getByText('create'));
  await waitFor(() => expect(setters.setSelectedCountry).toHaveBeenCalledWith({ id: 'new', name: 'New' }));
  expect(setters.setSelectedCity).toHaveBeenCalledWith(null);
  expect(setters.setSelectedDistrict).toHaveBeenCalledWith(null);
});

it('does not read the public country picker cache, which has no ids', async () => {
  client.setQueryData(['countries'], [{ value: 'Public', label: 'Public', name: 'Public' }]);
  renderSidebar();
  expect(await screen.findByText('Loaded country')).toBeInTheDocument();
});
