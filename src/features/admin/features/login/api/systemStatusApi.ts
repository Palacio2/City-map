import { supabase } from '@/shared/api/supabaseClient';

export interface ServiceStatus {
  online: boolean;
  latency: number;
}

async function measure(check: () => PromiseLike<boolean>): Promise<ServiceStatus> {
  const start = performance.now();
  try {
    const online = await check();
    return { online, latency: online ? Math.round(performance.now() - start) : 0 };
  } catch {
    return { online: false, latency: 0 };
  }
}

export const systemStatusApi = {
  pingDatabase: () => measure(async () => {
    const { error } = await supabase.from('cities').select('id').limit(1);
    return !error;
  }),

  pingGateway: () => measure(async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/health`, { method: 'GET' });
    return res.ok;
  }),

  getPlatformStats: async () => {
    const [cities, districts, users] = await Promise.all([
      supabase.from('cities').select('id', { count: 'exact', head: true }),
      supabase.from('districts').select('id', { count: 'exact', head: true }),
      supabase.rpc('get_total_users')
    ]);
    return {
      users: typeof users.data === 'number' ? users.data : 0,
      districts: districts.count || 0,
      cities: cities.count || 0
    };
  }
};
