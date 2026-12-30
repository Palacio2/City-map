import { loadSupabaseExtras } from '@/shared/api/supabaseClient';

export const subscribeToSubscriptionChanges = (userId: string, onChange: () => void): (() => void) => {
  let isStopped = false;
  let stop = () => { isStopped = true; };
  loadSupabaseExtras().then(client => {
    if (isStopped) return;
    const channel = client.channel('sub-updates-' + userId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_subscriptions', filter: 'user_id=eq.' + userId }, onChange)
      .subscribe();
    stop = () => { void client.removeChannel(channel); };
  }).catch(() => { /* Without live updates the plan is still read again every few minutes. */ });
  return () => stop();
};
