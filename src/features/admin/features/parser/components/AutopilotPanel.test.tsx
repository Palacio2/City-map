import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AutopilotPanel from './AutopilotPanel';
import { adminAutopilotApi } from '../api/adminAutopilotApi';

vi.mock('../api/adminAutopilotApi', () => ({ adminAutopilotApi: { overview: vi.fn(), verify: vi.fn(), setEnabled: vi.fn() } }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => ({ showAlert: vi.fn() }) }));

const overview = {
    enabled: false, canSwitch: true, waiting: 3, running: null, failed: [],
    cities: [{ id: 'c1', name: 'Toruń', country_id: 'pl', data_state: 'suspicious' as const, problems: [{ code: 'price_unusual', hide: true, district: 'Rubinkowo', details: { price: 1, typical: 2 } }] }],
};
const renderPanel = () => render(<QueryClientProvider client={new QueryClient()}><AutopilotPanel /></QueryClientProvider>);

describe('AutopilotPanel', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(adminAutopilotApi.overview).mockResolvedValue(overview);
        vi.mocked(adminAutopilotApi.verify).mockResolvedValue({});
        vi.mocked(adminAutopilotApi.setEnabled).mockResolvedValue({});
    });

    it('names the reason to check a city and marks it as checked', async () => {
        renderPanel();
        expect(await screen.findByText(/Rubinkowo/)).toHaveTextContent('admin_autopilot.problem.price_unusual');
        expect(screen.getByText('admin_autopilot.hidden')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'admin_autopilot.verify' }));
        await waitFor(() => expect(vi.mocked(adminAutopilotApi.verify).mock.calls[0][0]).toBe('c1'));
    });

    it('offers the switch only to the super admin', async () => {
        renderPanel();
        fireEvent.click(await screen.findByRole('button', { name: 'admin_autopilot.switch_on' }));
        await waitFor(() => expect(vi.mocked(adminAutopilotApi.setEnabled).mock.calls[0][0]).toBe(true));
    });

    it('hides the switch from other admins', async () => {
        vi.mocked(adminAutopilotApi.overview).mockResolvedValue({ ...overview, canSwitch: false });
        renderPanel();
        await screen.findByText('Toruń');
        expect(screen.queryByRole('button', { name: 'admin_autopilot.switch_on' })).toBeNull();
    });
});
