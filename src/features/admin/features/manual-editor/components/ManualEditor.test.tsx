import type { ComponentProps } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import imageCompression from 'browser-image-compression';
import ManualEditor from './ManualEditor';

const backend = vi.hoisted(() => ({ invoke: vi.fn(), upload: vi.fn(), remove: vi.fn() }));
const modals = vi.hoisted(() => ({ showAlert: vi.fn(), showConfirm: vi.fn() }));
vi.mock('react-i18next', () => { const t = (key: string) => key; return { useTranslation: () => ({ t }) }; });
vi.mock('browser-image-compression', () => ({ default: vi.fn() }));
vi.mock('@/shared/api/supabaseClient', () => ({
  supabase: {
    functions: { invoke: backend.invoke },
  },
  loadSupabaseExtras: async () => ({
    storage: { from: () => ({ upload: backend.upload, remove: backend.remove, getPublicUrl: () => ({ data: { publicUrl: 'https://cdn/new.webp' } }) }) },
  }),
}));
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => modals }));
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => ({ canDo: () => true }) }));
vi.mock('@/features/admin/core/hooks/useDynamicFields', () => ({ useDynamicFields: () => ({ fieldsConfig: [] }) }));
vi.mock('@/features/admin/features/map/components/MapEditorModal', () => ({ default: ({ isOpen }: { isOpen: boolean }) => isOpen ? <div data-testid="map-editor" /> : null }));
vi.mock('@/features/admin/core/ui/DynamicFormRenderer', () => ({
  DynamicFormRenderer: ({ formData, onChange }: { formData: Record<string, unknown>; onChange: (key: string, value: unknown) => void }) => (
    <button onClick={() => onChange('population', 5000)}>edit population, rent {String(formData.average_rent_price)}</button>
  ),
}));

let client: QueryClient;
let stored: Record<string, unknown>;
const saves = () => backend.invoke.mock.calls.map(([, options]) => options.body).filter(body => body.action === 'save').map(body => body.payload);
const renderEditor = () => {
  const props = { selectedCountry: null, selectedCity: { id: 'c', name: 'City' }, selectedDistrict: { id: 'd', name: 'District' }, setSelectedDistrict: vi.fn() };
  return render(<QueryClientProvider client={client}><ManualEditor {...props as ComponentProps<typeof ManualEditor>} /></QueryClientProvider>);
};
const pickPhoto = async (container: HTMLElement) => {
  const input = container.querySelector('input[type=file]') as HTMLInputElement;
  await act(async () => { fireEvent.change(input, { target: { files: [new File(['x'], 'x.png')] } }); });
};
const save = async () => {
  const count = saves().length;
  fireEvent.click(screen.getByText('admin_manual.editor.save_btn'));
  await waitFor(() => expect(saves()).toHaveLength(count + 1));
  await screen.findByText('admin_manual.editor.save_btn');
};

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  client = new QueryClient();
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
  stored = { id: 'd', population: 100, average_rent_price: 700, is_available: true, photo_url: 'https://cdn/old.webp' };
  backend.upload.mockResolvedValue({ error: null });
  backend.remove.mockResolvedValue({ error: null });
  backend.invoke.mockImplementation(async (_name, { body }) => ({ data: body.action === 'get' ? { data: stored } : { success: true }, error: null }));
});

it('does not restore the old photo when saving again after a photo change', async () => {
  vi.mocked(imageCompression).mockResolvedValue(new File(['x'], 'x.webp'));
  const { container } = renderEditor();
  await screen.findByText(/rent 700/);
  await pickPhoto(container);
  await save();
  await save();
  expect(saves()[0].photo_url).toBe('https://cdn/new.webp');
  expect(saves()[1].photo_url).not.toBe('https://cdn/old.webp');
});

it('saves only edited fields, so newer server values are not reverted', async () => {
  const { unmount } = renderEditor();
  await screen.findByText(/rent 700/);
  fireEvent.click(screen.getByText(/edit population/));
  unmount();
  stored = { ...stored, average_rent_price: 900 };
  renderEditor();
  await screen.findByText(/rent 900/);
  await save();
  expect(saves()[0]).toEqual({ population: 5000 });
  await save();
  expect(saves()[1]).toEqual({});
});

it('keeps editing when browser storage is full', async () => {
  renderEditor();
  await screen.findByText(/rent 700/);
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  fireEvent.click(screen.getByText(/edit population/));
  setItem.mockRestore();
  await save();
  expect(saves()[0].population).toBe(5000);
});

it('refreshes the district list after saving, because it shows the published state', async () => {
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  renderEditor();
  await screen.findByText(/rent 700/);
  await save();
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['admin', 'districts'] });
});

it('reports a photo that could not be processed', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(imageCompression).mockRejectedValue(new Error('not an image'));
  const { container } = renderEditor();
  await screen.findByText(/rent 700/);
  await pickPhoto(container);
  expect(modals.showAlert).toHaveBeenCalledWith('common.error', 'not an image', 'error');
});

it('recognises points stored as an object when scoring infrastructure', async () => {
  stored = { poi_data: { school: [[50, 30]] }, average_rent_price: 700 };
  renderEditor();
  await screen.findByText(/rent 700/);
  expect(screen.getByText('40%')).toBeInTheDocument();
});

it('does not open the map editor on data that is still loading', async () => {
  let resolveLoad!: (value: unknown) => void;
  backend.invoke.mockReturnValue(new Promise(resolve => { resolveLoad = resolve; }));
  renderEditor();
  fireEvent.click(screen.getByText('admin_manual.editor.map_editor'));
  expect(screen.queryByTestId('map-editor')).not.toBeInTheDocument();
  await act(async () => resolveLoad({ data: { data: stored }, error: null }));
  expect(screen.getByTestId('map-editor')).toBeInTheDocument();
});

it('uploads the photo chosen last when an earlier one finishes processing later', async () => {
  let resolveFirst!: (file: File) => void;
  const last = new File(['2'], 'last.webp');
  vi.mocked(imageCompression).mockReturnValueOnce(new Promise(resolve => { resolveFirst = resolve; })).mockResolvedValueOnce(last);
  const { container } = renderEditor();
  await screen.findByText(/rent 700/);
  await pickPhoto(container);
  await pickPhoto(container);
  await act(async () => resolveFirst(new File(['1'], 'first.webp')));
  await save();
  expect(backend.upload.mock.calls[0][1]).toBe(last);
});

it('keeps edits and a photo after leaving the district, says so and discards them only after a confirmation', async () => {
  vi.mocked(imageCompression).mockResolvedValue(new File(['x'], 'x.webp'));
  const { container, unmount } = renderEditor();
  await screen.findByText(/rent 700/);
  expect(screen.queryByRole('status')).toBeNull();
  fireEvent.click(screen.getByText(/edit population/));
  await pickPhoto(container);
  expect(screen.getByRole('status')).toHaveTextContent('admin_manual.editor.unsaved');
  unmount();
  renderEditor();
  expect(await screen.findByRole('status')).toHaveTextContent('admin_manual.editor.restored');
  fireEvent.click(screen.getByText('admin_manual.editor.discard'));
  expect(screen.getByRole('status')).toBeInTheDocument();
  await act(async () => modals.showConfirm.mock.calls[0][2]());
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
  await save();
  expect(saves()[0]).toEqual({});
});

it('removes the uploaded photo when the district could not be saved', async () => {
  vi.mocked(imageCompression).mockResolvedValue(new File(['x'], 'x.webp'));
  const { container } = renderEditor();
  await screen.findByText(/rent 700/);
  await pickPhoto(container);
  backend.invoke.mockResolvedValue({ data: null, error: new Error('refused') });
  fireEvent.click(screen.getByText('admin_manual.editor.save_btn'));
  await waitFor(() => expect(modals.showAlert).toHaveBeenCalledWith('common.error', 'refused', 'error'));
  const [[photo], [small]] = backend.upload.mock.calls;
  expect(small).toBe(`small/${photo}`);
  expect(backend.remove).toHaveBeenCalledWith([photo, small]);
  expect(screen.getByRole('status')).toBeInTheDocument();
});
