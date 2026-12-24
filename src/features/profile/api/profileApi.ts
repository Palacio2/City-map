import { supabase } from '@/shared/api/supabaseClient';
import { accountAvatar, accountName, ownName } from '@/shared/utils/accountProfile';
import type { UserProfile, ProfileEditPayload } from '../types';

export const getProfile = async (): Promise<UserProfile> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error('User not found');

  return {
    id: user.id,
    full_name: accountName(user.user_metadata),
    email: user.email || '',
    phone: user.user_metadata?.phone || '',
    avatar_url: accountAvatar(user.user_metadata)
  };
};

/** One request, so a rejected email cannot leave the other fields half saved. */
export const updateProfile = async ({ full_name, phone, email }: ProfileEditPayload): Promise<void> => {
  const { error } = await supabase.auth.updateUser({
    ...(email ? { email } : {}),
    data: { ...ownName(full_name), phone }
  });
  if (error) throw error;
};

export const updatePassword = async (password: string): Promise<void> => {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
};
