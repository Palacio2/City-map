import type { User } from '@supabase/supabase-js';

type Metadata = User['user_metadata'];
const text = (value: unknown) => typeof value === 'string' ? value : '';

/**
 * A sign-in through Google overwrites full_name and avatar_url with the data of the Google account.
 * What the person chose on this site is therefore kept under keys of its own, which win.
 * SQL repeats the rule in get_district_comments_with_users.
 */
export const accountName = (metadata: Metadata | undefined) => text(metadata?.profile_name) || text(metadata?.full_name);
export const accountAvatar = (metadata: Metadata | undefined) => text(metadata?.profile_avatar) || text(metadata?.avatar_url);
export const ownName = (name: string) => ({ full_name: name, profile_name: name });
export const ownAvatar = (path: string) => ({ avatar_url: path, profile_avatar: path });
