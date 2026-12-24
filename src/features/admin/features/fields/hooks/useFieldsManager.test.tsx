import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { FormEvent, ReactNode } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { FieldRow } from '../types';
import { useFieldsManager } from './useFieldsManager';

const api = vi.hoisted(() => ({
  getFields: vi.fn(), getGroups: vi.fn(), insertField: vi.fn(), updateField: vi.fn(), deleteField: vi.fn(),
}));
vi.mock('../api/adminFieldsApi', () => ({ adminFieldsApi: api }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const row = { id: '1', field_code: 'parks', admin_label: 'Parks', parser_config: {}, ui_group: 'g', is_active: true } as FieldRow;
let client: QueryClient;
const mount = () => renderHook(() => useFieldsManager(), {
  wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
});

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  api.getFields.mockReset().mockResolvedValue([row]);
  api.getGroups.mockReset().mockResolvedValue([]);
  api.updateField.mockReset().mockResolvedValue({ success: true });
});

it('distinguishes a failed load from an empty configuration', async () => {
  api.getFields.mockRejectedValueOnce(new Error('offline'));
  const { result } = mount();
  await waitFor(() => expect(result.current.isLoadError).toBe(true));
  act(() => result.current.reload());
  await waitFor(() => expect(result.current.fields).toEqual([row]));
  expect(result.current.isLoadError).toBe(false);
});

it('refreshes the public filters and the admin forms after a field is saved', async () => {
  client.setQueryData(['filtersConfig'], {});
  client.setQueryData(['fieldsConfig'], [row]);
  const { result } = mount();
  await waitFor(() => expect(result.current.fields).toHaveLength(1));
  act(() => result.current.handleEdit(row));
  await act(() => result.current.handleSubmit({ preventDefault: () => {} } as FormEvent));
  expect(api.updateField).toHaveBeenCalledWith('1', expect.objectContaining({ admin_label: 'Parks' }));
  expect(client.getQueryState(['filtersConfig'])?.isInvalidated).toBe(true);
  expect(client.getQueryState(['fieldsConfig'])?.isInvalidated).toBe(true);
});

it('does not save a field without a group and puts a new field last', async () => {
  api.getFields.mockResolvedValue([{ ...row, sort_order: 7 }]);
  const { result } = mount();
  await waitFor(() => expect(result.current.fields).toHaveLength(1));
  act(() => result.current.handleAddNew());
  expect(result.current.formData.sort_order).toBe(8);
  await act(() => result.current.handleSubmit({ preventDefault: () => {} } as FormEvent));
  expect(result.current.groupError).toBe('admin_fields.modal.group_required');
  expect(api.insertField).not.toHaveBeenCalled();
});
