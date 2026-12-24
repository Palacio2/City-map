import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { adminParserApi } from '../api/adminParserApi';
import ParserTab from './ParserTab';

const site = vi.hoisted(() => ({ rent: true }));
const guard = vi.hoisted(() => ({ canDo: vi.fn() }));
const fields = vi.hoisted(() => ({
  fieldsConfig: [{ id: '1', key: 'school_count', label: 'Schools', type: 'integer', source_type: 'osm_pbf', is_osm: true }],
  metricGroups: [],
}));
const osmOnly = fields.fieldsConfig;
vi.mock('@shared/siteConfig', async (original) => ({
  ...await original<typeof import('@shared/siteConfig')>(), get RENT_PRICES_ENABLED() { return site.rent; },
}));
vi.mock('react-i18next', () => { const t = (key: string) => key; const i18n = { language: 'uk' }; return { useTranslation: () => ({ t, i18n }) }; });
vi.mock('@/features/admin/core/context/useAdmin', () => ({ useAdmin: () => ({ currentAdmin: { role: 'super_admin' } }) }));
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => ({ canDo: guard.canDo, isSuperAdmin: true }) }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => fields }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: { getCountries: vi.fn(), getCities: vi.fn(), getDistricts: vi.fn() } }));
vi.mock('../api/adminParserApi', () => ({
  adminParserApi: {
    runOfflineParser: vi.fn(), getStatus: vi.fn(), getCurrentLog: vi.fn(), getPbfFiles: vi.fn(),
    getPendingResults: vi.fn(), deletePendingResults: vi.fn(), updatePending: vi.fn(),
  },
}));

const openStep = async (title: string) => {
  const tab = screen.getByRole('button', { name: title });
  await waitFor(() => expect(tab).toBeEnabled());
  fireEvent.click(tab);
};
const renderTab = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><ParserTab /></QueryClientProvider>
);

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  localStorage.setItem('parser_country', JSON.stringify({ id: 'ua', name: 'Україна' }));
  localStorage.setItem('parser_city', JSON.stringify({ id: 'k', name: 'Київ' }));
  guard.canDo.mockReturnValue(true);
  fields.fieldsConfig = osmOnly;
  site.rent = true;
  vi.mocked(adminGeoApi.getCountries).mockResolvedValue([]);
  vi.mocked(adminGeoApi.getCities).mockResolvedValue([]);
  vi.mocked(adminGeoApi.getDistricts).mockResolvedValue([{ id: 'd', name: 'Оболонь', is_available: true }]);
  vi.mocked(adminParserApi.getStatus).mockResolvedValue({ isParsing: false });
  vi.mocked(adminParserApi.getCurrentLog).mockResolvedValue('');
  vi.mocked(adminParserApi.getPbfFiles).mockResolvedValue(['map.pbf']);
  vi.mocked(adminParserApi.getPendingResults).mockResolvedValue([]);
  vi.mocked(adminParserApi.deletePendingResults).mockResolvedValue({});
  vi.mocked(adminParserApi.runOfflineParser).mockResolvedValue({});
  vi.mocked(adminParserApi.updatePending).mockResolvedValue({});
});

it('starts for a Ukrainian city without the OLX links that the server rejects', async () => {
  renderTab();
  await openStep('admin_parser.tab.step3_title');
  fireEvent.click(screen.getByText('admin_parser.metrics_modal.start'));
  await waitFor(() => expect(adminParserApi.runOfflineParser).toHaveBeenCalled());
  const config = vi.mocked(adminParserApi.runOfflineParser).mock.calls[0][0];
  expect(config.useOSM).toBe(true);
  expect(config.propertyUrls).toEqual({});
});

it('does not allow starting from the parameters step without permission', async () => {
  guard.canDo.mockImplementation((action: string) => action !== 'parser.run_offline');
  renderTab();
  await openStep('admin_parser.tab.step3_title');
  expect(screen.getByText('admin_parser.metrics_modal.start').closest('button')).toBeDisabled();
});

it('keeps edited values when another result row is removed', async () => {
  vi.mocked(adminParserApi.getPendingResults).mockResolvedValue([
    { district_id: 'd', district_name: 'Оболонь', school_count: 10 },
    { district_id: 'e', district_name: 'Поділ', school_count: 20 },
  ]);
  renderTab();
  await openStep('admin_parser.steps.parsing_and_results');
  fireEvent.change(await screen.findByDisplayValue('10'), { target: { value: '15' } });
  fireEvent.click(screen.getAllByTitle('admin_parser.results.remove')[1]);
  expect(screen.queryByText('Поділ')).not.toBeInTheDocument();
  expect(screen.getByDisplayValue('15')).toBeInTheDocument();
});

it('shows server errors of the log as errors', async () => {
  vi.mocked(adminParserApi.getCurrentLog).mockResolvedValue('[10:00] [INFO] started\n[10:01] [ERROR] failed');
  renderTab();
  await openStep('admin_parser.steps.parsing_and_results');
  expect(await screen.findByText('[ERROR] failed')).toHaveClass('text-rose-400');
  expect(screen.getByText('[INFO] started')).toHaveClass('text-slate-300');
});

const usePolishCity = () => {
  localStorage.setItem('parser_country', JSON.stringify({ id: 'pl', name: 'Польща' }));
  localStorage.setItem('parser_city', JSON.stringify({ id: 'kr', name: 'Kraków' }));
  localStorage.setItem('parser_region', JSON.stringify('malopolskie'));
  vi.mocked(adminGeoApi.getDistricts).mockResolvedValue([{ id: 'd', name: 'Bieżanów-Prokocim', is_available: true }]);
  fields.fieldsConfig = ['osm_pbf', 'gus', 'rcn', 'scraper'].map((source_type, index) =>
    ({ id: String(index), key: `field_${index}`, label: source_type, type: 'integer', source_type, is_osm: index === 0 }));
};
const start = async () => {
  fireEvent.click(screen.getByText('admin_parser.metrics_modal.start'));
  await waitFor(() => expect(adminParserApi.runOfflineParser).toHaveBeenCalled());
  return vi.mocked(adminParserApi.runOfflineParser).mock.calls[0][0];
};

it('sends the chosen sources and the rent link that Otodom understands', async () => {
  usePolishCity();
  renderTab();
  await openStep('admin_parser.tab.step3_title');
  fireEvent.click(screen.getByText('admin_parser.sources.gus'));
  const config = await start();
  expect(config).toMatchObject({ useOSM: true, useGUS: false, useRCN: true, useOtodom: true });
  expect((config.propertyUrls as Record<string, string>).d).toMatch(/\/wynajem\/mieszkanie\/.*krakow\/krakow\/krakow\/biezanow--prokocim\?/);
});

it('hides Otodom and never requests rent while rent prices are switched off', async () => {
  site.rent = false;
  usePolishCity();
  renderTab();
  await openStep('admin_parser.tab.step3_title');
  expect(screen.getByText('RCN (geoportal.gov.pl)')).toBeInTheDocument();
  expect(screen.queryByText('admin_parser.sources.scraper')).not.toBeInTheDocument();
  expect(await start()).toMatchObject({ useRCN: true, useOtodom: false, propertyUrls: {} });
});
