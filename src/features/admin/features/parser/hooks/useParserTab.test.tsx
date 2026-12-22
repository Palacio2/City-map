import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { adminParserApi } from '../api/adminParserApi';
import { useParserTab } from './useParserTab';

const modals = vi.hoisted(() => ({ showAlert: vi.fn(), showConfirm: vi.fn() }));
const fields = vi.hoisted(() => {
  const fieldsConfig = [
    { id: '1', key: 'school_count', label: 'Schools', type: 'integer' },
    { id: '2', key: 'air_quality', label: 'AQI', type: 'number' },
  ];
  return { fieldsConfig, metricGroups: [{ id: 'g', title: 'g', fields: fieldsConfig }] };
});
vi.mock('react-i18next', () => { const t = (key: string) => key; const i18n = { language: 'uk' }; return { useTranslation: () => ({ t, i18n }) }; });
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/context/useAdmin', () => ({ useAdmin: () => ({ currentAdmin: { role: 'super_admin' } }) }));
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => ({ canDo: () => true, isSuperAdmin: true }) }));
vi.mock('@/features/admin/core/hooks/useActionLogger', () => ({ useActionLogger: () => ({ withLogging: (_name: string, action: () => unknown) => action() }) }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => fields }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({
  adminGeoApi: { getCountries: vi.fn(), getCities: vi.fn(), getDistricts: vi.fn(), importGeoJson: vi.fn(), updateDistrictStatus: vi.fn() },
}));
vi.mock('../api/adminParserApi', () => ({
  adminParserApi: {
    findDistrictsOSM: vi.fn(), runOfflineParser: vi.fn(), getStatus: vi.fn(), getCurrentLog: vi.fn(), getPbfFiles: vi.fn(),
    getPendingResults: vi.fn(), deletePendingResults: vi.fn(), updatePending: vi.fn(), saveParsedResults: vi.fn(),
  },
}));

const cityA = { id: 'a', name: 'A' };
const cityB = { id: 'b', name: 'B' };
const district = (id: string) => ({ id, name: id, is_available: true });
const row = (id: string, values = {}) => ({ district_id: id, district_name: id, ...values });
const renderTab = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useParserTab(), { wrapper });
};
const flush = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  localStorage.setItem('parser_city', JSON.stringify(cityA));
  vi.mocked(adminGeoApi.getCountries).mockResolvedValue([]);
  vi.mocked(adminGeoApi.getCities).mockResolvedValue([]);
  vi.mocked(adminGeoApi.getDistricts).mockImplementation(async id => [district(`${id}1`), district(`${id}2`)]);
  vi.mocked(adminParserApi.getStatus).mockReset().mockResolvedValue({ isParsing: false });
  vi.mocked(adminParserApi.getCurrentLog).mockResolvedValue('');
  vi.mocked(adminParserApi.getPbfFiles).mockResolvedValue(['map.pbf']);
  vi.mocked(adminParserApi.getPendingResults).mockReset().mockResolvedValue([]);
  vi.mocked(adminParserApi.deletePendingResults).mockResolvedValue({});
  vi.mocked(adminParserApi.runOfflineParser).mockResolvedValue({});
  vi.mocked(adminParserApi.saveParsedResults).mockResolvedValue({});
});
afterEach(() => { vi.useRealTimers(); });

it('does not show districts of the previous city when its response is late', async () => {
  let resolveA!: (value: ReturnType<typeof district>[]) => void;
  vi.mocked(adminGeoApi.getDistricts).mockImplementation(id => id === 'a' ? new Promise(resolve => { resolveA = resolve; }) : Promise.resolve([district('b1')]));
  const { result } = renderTab();
  act(() => result.current.setCity(cityB));
  await waitFor(() => expect(result.current.logic.dbDistricts.map(d => d.id)).toEqual(['b1']));
  await act(async () => resolveA([district('a1')]));
  expect(result.current.logic.dbDistricts.map(d => d.id)).toEqual(['b1']);
});

it('does not offer districts found for one city to another city', async () => {
  vi.mocked(adminParserApi.findDistrictsOSM).mockResolvedValue({ districts: [{ name: 'Found in A' }] });
  const { result } = renderTab();
  await act(async () => { await result.current.logic.scanOSM(); });
  expect(result.current.logic.foundDistrictsOSM).toHaveLength(1);
  act(() => result.current.setCity(cityB));
  expect(result.current.logic.foundDistrictsOSM).toEqual([]);
});

it('selects every district of a new city, but lets the user deselect all of them', async () => {
  const { result } = renderTab();
  await waitFor(() => expect(result.current.selectedDistrictIds).toEqual(['a1', 'a2']));
  act(() => result.current.toggleSelectAll(false));
  expect(result.current.selectedDistrictIds).toEqual([]);
});

it('replaces a remembered map file that is no longer available', async () => {
  localStorage.setItem('parser_file', JSON.stringify('deleted.pbf'));
  const { result } = renderTab();
  await waitFor(() => expect(result.current.pbfFile).toBe('map.pbf'));
});

it('clears results on reset with a single confirmation and restores the default sources', async () => {
  vi.mocked(adminParserApi.getPendingResults).mockResolvedValue([row('a1')]);
  const { result } = renderTab();
  await waitFor(() => expect(result.current.processedParsedData).toHaveLength(1));
  act(() => result.current.handleResetAll());
  await act(async () => { await modals.showConfirm.mock.calls[0][2](); });
  expect(modals.showConfirm).toHaveBeenCalledTimes(1);
  expect(result.current.processedParsedData).toEqual([]);
  expect(adminParserApi.deletePendingResults).toHaveBeenCalled();

  await act(async () => result.current.handleStartParser());
  expect(adminParserApi.runOfflineParser).toHaveBeenCalledWith(expect.objectContaining({ useOSM: true }));
});

it('saves the city population and exact decimals, and never turns invalid input into zero', async () => {
  const { result } = renderTab();
  await act(async () => { await result.current.handleSave([row('a1', { school_count: 'abc', air_quality: '12,5', city_population: 900000 })]); });
  expect(adminParserApi.saveParsedResults).toHaveBeenCalledWith([{ district_id: 'a1', school_count: null, air_quality: 12.5, city_population: 900000 }]);
});

it('reports a failed boundary import on the step where it was started', async () => {
  const { result } = renderTab();
  const file = { text: async () => 'not json' } as File;
  await act(async () => { await (result.current.logic.importBoundariesGeoJSON as (file: File, cityId?: string) => Promise<void>)(file, 'a'); });
  expect(modals.showAlert).toHaveBeenCalledWith('common.error', expect.any(String), 'error');
});

it('hides results of the previous run as soon as a new one starts', async () => {
  vi.mocked(adminParserApi.getPendingResults).mockResolvedValue([row('old')]);
  const { result } = renderTab();
  await waitFor(() => expect(result.current.processedParsedData).toHaveLength(1));
  await act(async () => result.current.handleStartParser());
  expect(result.current.logic.isParsing).toBe(true);
  expect(result.current.processedParsedData).toEqual([]);
});

it('keeps following the job when one status request fails', async () => {
  vi.useFakeTimers();
  vi.mocked(adminParserApi.getStatus).mockResolvedValue({ isParsing: true });
  const { result } = renderTab();
  await flush();
  expect(result.current.logic.isParsing).toBe(true);
  vi.mocked(adminParserApi.getStatus).mockRejectedValueOnce(new Error('network'));
  await flush(2100);
  expect(result.current.logic.isParsing).toBe(true);
});

it('asks for the results again when they fail to load after the job has finished', async () => {
  vi.useFakeTimers();
  vi.mocked(adminParserApi.getStatus).mockResolvedValue({ isParsing: true });
  const { result } = renderTab();
  await flush();
  vi.mocked(adminParserApi.getStatus).mockResolvedValue({ isParsing: false });
  vi.mocked(adminParserApi.getPendingResults).mockRejectedValueOnce(new Error('network')).mockResolvedValue([row('a1')]);
  await flush(2100);
  await flush(2100);
  expect(result.current.processedParsedData).toHaveLength(1);
  expect(result.current.logic.isParsing).toBe(false);
});

it('ignores a status requested before the job was started', async () => {
  vi.useFakeTimers();
  const { result } = renderTab();
  await flush();
  let resolveStale!: (status: { isParsing: boolean }) => void;
  vi.mocked(adminParserApi.getStatus).mockReturnValueOnce(new Promise(resolve => { resolveStale = resolve; }));
  vi.mocked(adminParserApi.getCurrentLog).mockResolvedValue('[t] [INFO] older job');
  await flush(10_000);
  await act(async () => result.current.handleStartParser());
  await act(async () => resolveStale({ isParsing: false }));
  await flush();
  expect(result.current.logic.isParsing).toBe(true);
});

it('does not discard results when the field list is not loaded', async () => {
  const { fieldsConfig, metricGroups } = fields;
  Object.assign(fields, { fieldsConfig: [], metricGroups: [] });
  const { result } = renderTab();
  await act(async () => { await result.current.handleSave([row('a1', { school_count: 5 })]); });
  Object.assign(fields, { fieldsConfig, metricGroups });
  expect(adminParserApi.saveParsedResults).not.toHaveBeenCalled();
  expect(adminParserApi.deletePendingResults).not.toHaveBeenCalled();
  expect(modals.showAlert).toHaveBeenCalledWith('common.error', 'admin_parser.tab.save_error', 'error');
});
