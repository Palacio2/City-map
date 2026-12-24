import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { supabase } from '@/shared/api/supabaseClient';
import { ownName } from '@/shared/utils/accountProfile';
import type { Language } from '@shared/languages';
import type { LoginFormValues, RegisterFormValues } from '../validation';

export const loginUser = async (credentials: LoginFormValues) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password
  });
  if (error) throw error;
  return data;
};

/** `language` is saved with the account: Supabase picks the language of its letters by it. */
export const registerUser = async (data: RegisterFormValues, language: Language) => {
  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { ...ownName(data.name), locale: language },
      emailRedirectTo: `${globalThis.location.origin}/auth/callback`
    }
  });
  if (error) throw error;
  return authData;
};

export const resetPassword = async (email: string) => {
  const redirectUrl = `${globalThis.location.origin}/auth/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl,
  });
  if (error) throw error;
};

export const resendConfirmation = async (email: string) => {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${globalThis.location.origin}/auth/callback` }
  });
  if (error) throw error;
};

export const signInWithProvider = async (provider: 'google') => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${globalThis.location.origin}/auth/callback`,
      skipBrowserRedirect: false
    }
  });
  if (error) throw error;
};

/** Reads the stored session and confirms with the server that its user still exists. */
export const fetchVerifiedSession = async (): Promise<Session | null> => {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return null;

  const { error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  return session;
};

/** Returns the unsubscribe function. The callback must stay synchronous and never await another Auth call. */
export const subscribeToAuthChanges = (
  onChange: (event: AuthChangeEvent, session: Session | null) => void
): (() => void) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(onChange);
  return () => subscription.unsubscribe();
};

export const saveAccountLanguage = async (language: Language): Promise<void> => {
  const { error } = await supabase.auth.updateUser({ data: { locale: language } });
  if (error) throw error;
};

export const signOutUser = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
