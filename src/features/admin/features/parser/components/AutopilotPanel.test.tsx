import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import AutopilotPanel from './AutopilotPanel';
import { adminAutopilotApi } from '../api/adminAutopilotApi';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';

const modals = vi.hoisted(() => ({ showAlert: vi.fn(), showConfirm: vi.fn() }));
const rights = vi.hoisted(() => ({ canDo: vi.fn((_permission: string) => true) }));
vi.mock('../api/adminAutopilotApi', () => ({ adminAutopilotApi: { overview: vi.fn(), verify: vi.fn(), setEnabled: vi.fn() } }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: { getDistricts: vi.fn(), getDistrictData: vi.fn(), manageDistrict: vi.fn() } }));
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: {} }));
vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => rights }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => ({ fieldsConfig: [] }) }));
vi.mock('@/features/admin/features/map/components/MapEditorModal', () => ({ default: () => null }));
vi.mock('@/features/admin/core/ui/DynamicFormRenderer', () => ({
    DynamicFormRenderer: ({ formData, onChange }: { formData: Record<string, unknown>; onChange: (key: string, value: unknown) => void }) => (
        <button onClick={() => onChange('average_rent_price', 1700)}>rent {String(formData.average_rent_price)}</button>
    ),
}));

const overview = {
    enabled: false, canSwitch: true, waiting: 3, running: null, failed: [],
    cities: [
        { id: 'c1', name: 'Toruń', country_id: 'pl', data_state: 'suspicious' as const, problems: [{ code: 'rent_unusual', hide: true, district: 'Rubinkowo', details: { rent: 3350, typical: 1645 } }] },
        { id: 'c2', name: 'Kielce', country_id: 'pl', data_state: 'collected' as const, problems: [] },
    ],
};
const renderPanel = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AutopilotPanel /></QueryClientProvider>);
const openList = async () => {
    renderPanel();
    fireEvent.click(await screen.findByRole('button', { name: 'admin_autopilot.open_list' }));
    return within(await screen.findByRole('dialog'));
};
const verified = () => vi.mocked(adminAutopilotApi.verify).mock.calls.map(([id]) => id);

describe('AutopilotPanel', () => {
    // The editor is loaded on demand; on a busy computer its first load takes longer than one test may.
    beforeAll(() => import('./CityReview'), 60_000);
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        rights.canDo.mockReturnValue(true);
        vi.mocked(adminAutopilotApi.overview).mockResolvedValue(overview);
        vi.mocked(adminAutopilotApi.verify).mockResolvedValue({});
        vi.mocked(adminAutopilotApi.setEnabled).mockResolvedValue({});
        vi.mocked(adminGeoApi.getDistricts).mockResolvedValue([{ id: 'd1', name: 'Bielany', is_available: true }, { id: 'd2', name: 'Rubinkowo', is_available: true }]);
        vi.mocked(adminGeoApi.getDistrictData).mockImplementation(async id => ({ id, average_rent_price: id === 'd2' ? 3350 : 1600, is_available: true }));
        vi.mocked(adminGeoApi.manageDistrict).mockResolvedValue({});
    });

    it('shows the cities only in the window, with the reasons, and marks one as checked', async () => {
        renderPanel();
        await screen.findByRole('button', { name: 'admin_autopilot.open_list' });
        expect(screen.queryByText('Toruń')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'admin_autopilot.open_list' }));
        const dialog = within(await screen.findByRole('dialog'));
        expect(dialog.getByText(/Rubinkowo/)).toHaveTextContent('admin_autopilot.problem.rent_unusual');
        expect(dialog.getByText('admin_autopilot.hidden')).toBeInTheDocument();
        fireEvent.click(dialog.getByRole('button', { name: 'admin_autopilot.verify: Toruń' }));
        await waitFor(() => expect(verified()).toEqual(['c1']));
    });

    it('opens the district with the problem, saves a correction and then marks the city', async () => {
        const dialog = await openList();
        fireEvent.click(dialog.getByRole('button', { name: 'common.edit: Toruń' }));
        fireEvent.click(await dialog.findByText('rent 3350', undefined, { timeout: 5000 }));
        fireEvent.click(await dialog.findByText('admin_manual.editor.save_btn'));
        await waitFor(() => expect(adminGeoApi.manageDistrict).toHaveBeenCalledWith({ action: 'save', districtId: 'd2', payload: { average_rent_price: 1700 } }));
        await waitFor(() => expect(dialog.queryByText('admin_manual.editor.unsaved')).toBeNull());

        fireEvent.click(dialog.getByRole('button', { name: 'admin_autopilot.verify' }));
        await waitFor(() => expect(verified()).toEqual(['c1']));
        expect(modals.showConfirm).not.toHaveBeenCalled();
        expect(await dialog.findByText('Kielce')).toBeInTheDocument();
    });

    it('asks before marking a city whose corrections are not saved', async () => {
        const dialog = await openList();
        fireEvent.click(dialog.getByRole('button', { name: 'common.edit: Toruń' }));
        fireEvent.click(await dialog.findByText('rent 3350', undefined, { timeout: 5000 }));
        await dialog.findByText('admin_manual.editor.unsaved');
        fireEvent.click(dialog.getByRole('button', { name: 'admin_autopilot.verify' }));
        expect(modals.showConfirm).toHaveBeenCalledTimes(1);
        expect(verified()).toEqual([]);
    });

    it('offers no editing to an admin who may not save', async () => {
        rights.canDo.mockReturnValue(false);
        const dialog = await openList();
        expect(dialog.getByText('Toruń')).toBeInTheDocument();
        expect(dialog.queryByRole('button', { name: 'common.edit: Toruń' })).toBeNull();
        expect(dialog.queryByRole('button', { name: 'admin_autopilot.verify: Toruń' })).toBeNull();
    });

    it('offers the switch only to the super admin', async () => {
        renderPanel();
        fireEvent.click(await screen.findByRole('button', { name: 'admin_autopilot.switch_on' }));
        await waitFor(() => expect(vi.mocked(adminAutopilotApi.setEnabled).mock.calls[0][0]).toBe(true));
    });

    it('hides the switch from other admins', async () => {
        vi.mocked(adminAutopilotApi.overview).mockResolvedValue({ ...overview, canSwitch: false });
        renderPanel();
        await screen.findByRole('button', { name: 'admin_autopilot.open_list' });
        expect(screen.queryByRole('button', { name: 'admin_autopilot.switch_on' })).toBeNull();
    });
});
