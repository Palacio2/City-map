import type { SignInWithPasswordCredentials } from '@supabase/supabase-js';
import { edgeRes } from './edgeClient';
import { supabase } from './supabaseClient';

export const adminAuthApi = {
  getUser: async () => await supabase.auth.getUser(),
  getSession: async () => await supabase.auth.getSession(),
  signIn: async (credentials: SignInWithPasswordCredentials) => await supabase.auth.signInWithPassword(credentials),
  signOut: async () => await supabase.auth.signOut(),
  getAdminProfile: async (userId: string) => {
    const { data, error } = await supabase.from('admin_profiles').select('role, assigned_cities, allowed_tabs').eq('user_id', userId).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },
  mfa: {
    listFactors: async () => await supabase.auth.mfa.listFactors(),
    unenroll: async (params: { factorId: string }) => await supabase.auth.mfa.unenroll(params),
    enroll: async (params: { factorType: 'totp' }) => await supabase.auth.mfa.enroll(params),
    challenge: async (params: { factorId: string }) => await supabase.auth.mfa.challenge(params),
    verify: async (params: { factorId: string; challengeId: string; code: string }) => await supabase.auth.mfa.verify(params)
  },
  insertAuthLog: () => edgeRes('admin-logs-manage', { action: 'insert_auth_log' })
};
