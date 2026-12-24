import type { TFunction } from 'i18next';
import type { AuditLogItem } from '@/features/admin/core/types/ui.types';

/** Server actions look like "admin_delete", "save_district" or "update_role". */
export const getActionVariant = (action: string) => {
    const name = action.toLowerCase();
    if (/delet|remov|revok|terminat/.test(name)) return 'danger';
    if (/grant|creat|insert|import/.test(name)) return 'success';
    if (/updat|save|enabl|disabl/.test(name)) return 'warning';
    return 'primary';
};

const list = (value: unknown): string[] => Array.isArray(value) ? value.map(String) : [];

export const formatDetails = ({ old_data: before, new_data: after }: Pick<AuditLogItem, 'old_data' | 'new_data'>, t: TFunction<'db'>): string => {
    if (!after) return '-';
    for (const field of ['allowed_tabs', 'assigned_cities']) {
        if (!Array.isArray(after[field]) && !Array.isArray(before?.[field])) continue;
        const [old, now] = [list(before?.[field]), list(after[field])];
        const nothing = t('admin_audit.tab.nothing');
        return t('admin_audit.tab.access_change', {
            added: now.filter(id => !old.includes(id)).join(', ') || nothing,
            removed: old.filter(id => !now.includes(id)).join(', ') || nothing,
        });
    }
    if (after.role && before?.role) return t('admin_audit.tab.role_change', { from: before.role, to: after.role });
    if (after.role) return t('admin_audit.tab.role_details', { role: after.role });
    if (after.plan) return t('admin_audit.tab.plan_details', { plan: after.plan, days: after.days });
    if (after.code) return t('admin_audit.tab.code_details', { code: after.code, discount: after.percent_off });
    if (Array.isArray(after.changed_fields)) return after.changed_fields.join(', ');
    return JSON.stringify(after);
};
