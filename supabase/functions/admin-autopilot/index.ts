import { requireAction, requireCity, requireSuperAdmin } from '../../../shared/authorization.ts';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { RequestError } from '../_shared/request.ts';

async function overview({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess) {
  let unverified = supabaseAdmin.from('cities').select('id, name, country_id, data_state').neq('data_state', 'verified').order('name');
  if (!isSuperAdmin) unverified = unverified.in('id', assignedCities);
  const [settings, queue, cities] = await Promise.all([
    rows(supabaseAdmin.from('autopilot_settings').select('enabled').single()),
    rows(supabaseAdmin.from('autopilot_cities').select('name, state, error, problems, city_id').order('population', { ascending: false })),
    rows(unverified),
  ]);
  const problems = new Map((queue ?? []).map(item => [item.city_id, item.problems]));
  return {
    enabled: settings?.enabled === true,
    canSwitch: isSuperAdmin,
    waiting: (queue ?? []).filter(item => item.state === 'waiting').length,
    running: (queue ?? []).find(item => item.state === 'running')?.name ?? null,
    failed: isSuperAdmin ? (queue ?? []).filter(item => item.state === 'failed').map(({ name, error }) => ({ name, error })) : [],
    cities: (cities ?? []).map(city => ({ ...city, problems: problems.get(city.id) ?? [] })),
  };
}

serveAdmin(async ({ access, body: { action, cityId, enabled } }) => {
  const { supabaseAdmin, user } = access;
  requireAction(access, 'manual', 'parser');
  switch (action) {
    case 'overview': return await overview(access);
    case 'verify':
      requireAction(access, 'manual.save');
      requireCity(access, cityId);
      await rows(supabaseAdmin.rpc('verify_city', { p_actor: user.id, p_city: requiredId(cityId, 'cityId') }));
      return { success: true };
    case 'set_enabled':
      requireSuperAdmin(access);
      if (typeof enabled !== 'boolean') throw new RequestError('Invalid enabled');
      await rows(supabaseAdmin.rpc('set_autopilot_enabled', { p_actor: user.id, p_enabled: enabled }));
      return { success: true };
    default: throw new RequestError('Unknown action');
  }
}, { unavailable: 'Autopilot unavailable' });
