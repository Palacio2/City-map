import { LEGAL_VERSION } from '../shared/siteConfig.ts';

/** Answers instead of Supabase: the browser never reaches a real service. */
export const USER = {
  id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'fixture@example.invalid',
  app_metadata: {}, user_metadata: { full_name: 'Fixture' }, created_at: '2026-01-01T00:00:00Z', factors: [],
};
export const PASSWORD = 'Fixture-password-1!';
export const MFA_CODE = '123456';

const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
export function session(user, aal = 'aal1') {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const claims = { sub: user.id, role: 'authenticated', email: user.email, app_metadata: user.app_metadata, aal, amr: [], exp };
  return { access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.${encode('fixture')}`,
    token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'fixture', user };
}

const field = (key, type, extra = {}) => ({ key, dbKey: key, type, icon: null, isPremiumField: false, isRealtorOnly: false, ...extra });
const category = (key, icon, fields) => ({ key, labelKey: `common.categories.${key}`, icon, ratingDbKey: `${key}_rating`, fields });
export const FILTERS = {
  medicine: category('medicine', '🏥', [field('hospitals_count', 'boolean'), field('clinics_count', 'boolean'), field('pharmacies_count', 'boolean')]),
  transport: category('transport', '🚌', [field('bus_stops_count', 'boolean')]),
};
export const DISTRICTS = ['Mokotów', 'Wola', 'Ochota'].map((name, index) => ({
  id: `22222222-2222-4222-8222-22222222222${index}`, name, is_available: true, photo_url: `https://fixture.invalid/functions/v1/get-district-photo?id=${index}`, updated_at: '2026-12-01T00:00:00Z',
  city: 'Warszawa', country: 'Poland',
  filterData: { hospitals_count: 1 + index, clinics_count: 3, pharmacies_count: 9, bus_stops_count: 40, medicine_rating: 7.5, transport_rating: 8, population: 200000 },
}));
const DASHBOARD = {
  stats: { totalCountries: 1, totalCities: 1, totalDistricts: 3, publishedDistricts: 3, problematicDistricts: [], outdatedDistricts: [] },
  chartData: [{ label: '24.12', value: 0 }],
};

const FUNCTIONS = {
  'get-filters-config': () => FILTERS,
  'get-districts': body => {
    if (body.ids) return DISTRICTS.filter(({ id }) => body.ids.split(',').includes(id));
    const filters = JSON.parse(body.filters ?? '{}');
    const districts = Object.keys(filters).length > 1 ? DISTRICTS.slice(0, 1) : DISTRICTS;
    return body.includeTotals ? { districts, total: districts.length, originalTotal: DISTRICTS.length } : districts;
  },
  'cityCountrySelect/countries': () => [{ name: 'Poland', is_available: true }],
  'cityCountrySelect/cities/Poland': () => [{ name: 'Warszawa', is_available: true }],
  'cityCountrySelect/popular-cities': () => [{ id: '1', city: 'Warszawa', country: 'Poland', is_available: true, districtsCount: 3, visits: 1 }],
  'get-subscription-status': () => ({ plan: 'free', status: 'active' }),
  'get-district-comments': () => ({ comments: [], total: 0 }),
  'get-plan-prices': () => ({ month: { amount: 49, currency: 'PLN' }, year: { amount: 490, currency: 'PLN' } }),
  'join-early-access': () => ({ success: true }),
  'admin-dashboard-stats': () => ({ data: DASHBOARD }),
  'admin-logs-manage': () => ({ data: { success: true } }),
};

/** `requests` collects what the site asked for; `unknown`: addresses without an answer here and blocked content. */
export async function serve(page, { user = USER } = {}) {
  const requests = [], unknown = [];
  // A rule of the site's own security headers that stops something is a failure too.
  page.on('console', message => { if (/Content Security Policy/i.test(message.text())) unknown.push(message.text()); });
  const factor = { id: 'factor', factor_type: 'totp', status: 'verified', friendly_name: 'fixture', created_at: USER.created_at, updated_at: USER.created_at };
  await page.route(url => !['localhost', '127.0.0.1'].includes(url.hostname), async route => {
    const request = route.request();
    const url = new URL(request.url());
    const answer = (json, status = 200) => route.fulfill({ status, json, headers: {
      'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*',
    } });
    if (url.hostname !== 'fixture.invalid') return route.abort();
    if (request.method() === 'OPTIONS') return answer({});
    const body = request.postDataJSON?.() ?? {};
    const path = decodeURIComponent(url.pathname);
    requests.push({ path, body });
    if (path === '/auth/v1/token') return body.password === PASSWORD || body.refresh_token ? answer(session(user)) : answer({ error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400);
    if (path === '/auth/v1/user') return answer({ ...user, factors: user.app_metadata.role ? [factor] : [] });
    if (path === '/auth/v1/logout') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    if (path.endsWith('/challenge')) return answer({ id: 'challenge', type: 'totp', expires_at: Math.floor(Date.now() / 1000) + 300 });
    if (path.endsWith('/verify')) return body.code === MFA_CODE ? answer(session(user, 'aal2')) : answer({ error_code: 'mfa_verification_failed', msg: 'Invalid TOTP code entered' }, 422);
    if (path === '/rest/v1/admin_profiles') return answer({ role: user.app_metadata.role, assigned_cities: [], allowed_tabs: ['dashboard'] });
    if (path === '/rest/v1/favorite_districts') return answer([{ district_id: DISTRICTS[0].id }]);
    if (path === '/functions/v1/get-district-photo') return route.fulfill({ path: 'public/preview.jpg', headers: { 'access-control-allow-origin': '*' } });
    if (path === '/rest/v1/user_stats') return answer([{ is_terms_accepted: true, terms_version: LEGAL_VERSION }]);
    if (path.startsWith('/rest/v1/')) return answer([]);
    const respond = FUNCTIONS[path.replace('/functions/v1/', '')];
    if (respond) return answer(respond(body));
    unknown.push(path);
    return answer({ error: 'No fixture' }, 404);
  });
  await page.addInitScript(() => { localStorage.setItem('i18nextLng', 'uk'); localStorage.setItem('rodo_accepted', 'true'); localStorage.setItem('cookie_consent', 'false'); });
  return { requests, unknown };
}
