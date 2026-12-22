import { secretKey, publishableKey } from './keys.ts';
import { createClient } from "npm:@supabase/supabase-js@2.112.2";
import { RequestError } from './request.ts';
import { normalizeAdminProfile, requireVerifiedMfa } from '../../../shared/authorization.js';

const getAdminClient = (verifiedActor?: string) => {
    return createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        secretKey(),
        verifiedActor ? { global: { headers: { 'x-citymaps-admin-actor': verifiedActor } } } : undefined
    );
};

export const verifyAdminUser = async (req: Request) => {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new RequestError('Unauthorized', 401);

    const token = authHeader.replace("Bearer ", "");
    const supabaseClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        publishableKey(),
        { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !user) throw new RequestError('Unauthorized', 401);
    requireVerifiedMfa(token);

    const supabaseAdmin = getAdminClient();

    const { data: profile, error: profileError } = await supabaseAdmin
        .from("admin_profiles")
        .select("role, allowed_tabs, assigned_cities")
        .eq("user_id", user.id)
        .maybeSingle();

    if (profileError) throw new RequestError('Unable to verify admin permissions', 503);
    const access = normalizeAdminProfile(profile);

    return {
        user,
        ...access,
        // Never copy this header from the incoming request. PostgREST accepts
        // the actor context only on our server's service-role connection.
        supabaseAdmin: getAdminClient(user.id),
        hasTab: (tab: string) => access.isSuperAdmin || access.allowedTabs.includes(tab)
    };
};
