import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import type { FieldGroupItem } from '@/features/admin/core/types/schemas.types';
import type { FieldRow } from '../types';

export const adminFieldsApi = {
    getFields: () => invokeAdminApi<FieldRow[]>('admin-fields-manage', { action: 'get_fields' }),
    getGroups: () => invokeAdminApi<FieldGroupItem[]>('admin-fields-manage', { action: 'get_groups' }),
    insertField: (payload: Record<string, unknown>) => invokeAdminApi('admin-fields-manage', { action: 'create_field', payload }),
    updateField: (id: string, payload: Record<string, unknown>) => invokeAdminApi('admin-fields-manage', { action: 'update_field', payload: { id, updates: payload } }),
    deleteField: (id: string) => invokeAdminApi('admin-fields-manage', { action: 'delete_field', payload: { id } }),
};
