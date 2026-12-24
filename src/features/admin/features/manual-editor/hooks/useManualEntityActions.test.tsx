import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { ModalProvider } from '@/features/admin/core/context/ModalProvider';
import type { EntityType, ManualSelection } from '../types';
import { useManualEntityActions } from './useManualEntityActions';

const api = vi.hoisted(() => ({ getCities: vi.fn(), getDistricts: vi.fn(), deleteCountry: vi.fn(), deleteCity: vi.fn() }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: api }));
vi.mock('react-i18next', () => {
  const t = (key: string, options?: object) => options ? `${key} ${JSON.stringify(options)}` : key;
  return { useTranslation: () => ({ t }) };
});

const selection = { setSelectedCountry: vi.fn(), setSelectedCity: vi.fn(), setSelectedDistrict: vi.fn() } as unknown as ManualSelection;
function Harness({ type }: { type: EntityType }) {
  const { confirmDelete } = useManualEntityActions(selection);
  return <button onClick={() => confirmDelete(type, { id: 'x', name: 'Kyiv' })}>delete</button>;
}
const open = (type: EntityType) => {
  render(<QueryClientProvider client={new QueryClient()}><ModalProvider><Harness type={type} /></ModalProvider></QueryClientProvider>);
  fireEvent.click(screen.getByText('delete'));
};

beforeEach(() => {
  vi.resetAllMocks();
  api.getCities.mockResolvedValue([{ id: 'a' }, { id: 'b' }]);
  api.getDistricts.mockResolvedValue([{ id: '1' }, { id: '2' }, { id: '3' }]);
  api.deleteCity.mockResolvedValue({ success: true });
});

it('shows how much a country holds', async () => {
  open('country');
  expect(await screen.findByText(/confirm_delete_country.*"cities":2,"districts":6/)).toBeInTheDocument();
});

it('deletes a city only after its name is typed', async () => {
  open('city');
  const confirm = await screen.findByRole('button', { name: 'common.confirm' });
  expect(confirm).toBeDisabled();
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Kyi' } });
  expect(confirm).toBeDisabled();
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Kyiv' } });
  fireEvent.click(confirm);
  await waitFor(() => expect(api.deleteCity).toHaveBeenCalledWith('x'));
});

it('does not offer the deletion when its size is unknown', async () => {
  api.getDistricts.mockRejectedValue(new Error('offline'));
  open('city');
  expect(await screen.findByText('offline')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'common.confirm' })).not.toBeInTheDocument();
});
