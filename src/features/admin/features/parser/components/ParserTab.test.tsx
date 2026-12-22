import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { adminParserApi } from '../api/adminParserApi';
import ParserTab from './ParserTab';

const guard = vi.hoisted(() => ({ canDo: vi.fn() }));
const fields = vi.hoisted(() => ({
  fieldsConfig: [{ id: '1', key: 'school_count', label: 'Schools', type: 'integer', source_type: 'osm_pbf', is_osm: true }],
  metricGroups: [],
}));
vi.mock('react-i18next', () => { const t = (key: string) => key; const i18n = { language: 'uk' }; return { useTranslation: () => ({ t, i18n }) }; });
vi.mock('@/features/admin/core/context/useAdmin', () => ({ useAdmin: () => ({ currentAdmin: { role: 'super_admin' } }) }));
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => ({ canDo: guard.canDo, isSuperAdmin: true }) }));
vi.mock('@/features/admin/core/hooks/useActionLogger', () => ({ useActionLogger: () => ({ withLogging: vi.fn() }) }));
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
