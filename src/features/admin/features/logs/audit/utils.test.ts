import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { formatDetails, getActionVariant } from './utils';

const t = ((key: string, values?: object) => values ? `${key.split('.').pop()} ${JSON.stringify(values)}` : key.split('.').pop()) as unknown as TFunction<'db'>;

describe('audit log rows', () => {
    it.each([['admin_delete', 'danger'], ['delete_city', 'danger'], ['admin_insert', 'success'], ['save_district', 'warning'],
        ['update_role', 'warning'], ['verified_admin_session', 'primary']])('marks %s as %s', (action, variant) => {
        expect(getActionVariant(action)).toBe(variant);
    });
    it('shows which rights were added and removed', () => {
        expect(formatDetails({ old_data: { allowed_tabs: ['users', 'audit'] }, new_data: { changed_fields: ['allowed_tabs'], allowed_tabs: ['users', 'ai'] } }, t))
            .toBe('access_change {"added":"ai","removed":"audit"}');
    });
    it('shows the previous role and the names of other changed fields', () => {
        expect(formatDetails({ old_data: { role: 'user' }, new_data: { role: 'admin' } }, t)).toBe('role_change {"from":"user","to":"admin"}');
        expect(formatDetails({ new_data: { source: 'server_row_trigger', changed_fields: ['uk', 'pl'] } }, t)).toBe('uk, pl');
        expect(formatDetails({ new_data: null }, t)).toBe('-');
    });
});
