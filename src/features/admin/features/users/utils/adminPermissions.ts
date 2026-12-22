import { ADMIN_PERMISSIONS_CONFIG } from '@/features/admin/core/config/adminRoles';

/**
 * Drops action permissions whose tab is not granted. The form hides the actions of
 * an unselected tab, but the server checks each action on its own.
 */
export function withoutOrphanActions(selected: string[]): string[] {
    const orphans = new Set(ADMIN_PERMISSIONS_CONFIG
        .flatMap(group => group.permissions)
        .filter(tab => !selected.includes(tab.id))
        .flatMap(tab => tab.actions ?? [])
        .map(action => action.id));
    return selected.filter(id => !orphans.has(id));
}
