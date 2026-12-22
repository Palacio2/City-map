import { supabase } from '@/shared/api/supabaseClient';
import { adminAuthApi } from '@/shared/api/adminAuthApi';
import type { AdminUser } from '../types/admin.types';

const ADMIN_ROLES = ['admin', 'super_admin'];

/** Returns the admin behind the current session, or null when the login form must be shown. */
export async function fetchCurrentAdmin(): Promise<AdminUser | null> {
    const { data: { session }, error: sessionError } = await adminAuthApi.getSession();
    if (sessionError) throw sessionError;
    if (!session) return null;

    // The server accepts only MFA-verified (AAL2) tokens, including for admins who have not enrolled yet.
    const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aalError) throw aalError;
    if (aal?.currentLevel !== 'aal2') return null;

    const profile = await adminAuthApi.getAdminProfile(session.user.id);
    const role = profile?.role || session.user.app_metadata?.role;
    if (!ADMIN_ROLES.includes(role)) return null;

    return {
        id: session.user.id,
        email: session.user.email || '',
        role,
        cities: profile?.assigned_cities || [],
        allowed_tabs: profile?.allowed_tabs || ['dashboard']
    };
}

/** A failed global sign-out keeps the local session, so this device must then be signed out separately. */
export async function signOutAdmin(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) await supabase.auth.signOut({ scope: 'local' });
}
