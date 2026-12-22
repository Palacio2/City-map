import { supabase } from '@/shared/api/supabaseClient';

/** Reports changes to the user's own subscription rows. Returns the unsubscribe function. */
export const subscribeToSubscriptionChanges = (userId: string, onChange: () => void): (() => void) => {
  const channel = supabase.channel('sub-updates-' + userId)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'user_subscriptions', filter: 'user_id=eq.' + userId }, onChange)
    .subscribe();
  return () => { void supabase.removeChannel(channel); };
};
