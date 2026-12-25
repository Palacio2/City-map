/**
 * Presses every button of every page, one at a time on a fresh page, and prints the ones that do nothing
 * or break something. Long, so it is run by hand: npm run check:buttons (while the tested site from playwright.config.mjs is served).
 * Limit it with a part of the page name: npm run check:buttons -- admin:users
 */
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PERMISSION_SECTIONS } from '../shared/permissions.ts';
import { ROUTES } from '../shared/routes.ts';
import { DISTRICTS, serve, session, USER } from './server.mjs';

const ORIGIN = process.env.E2E_ORIGIN ?? 'http://localhost:4179';
const STORAGE = 'sb-fixture-auth-token';
const now = '2026-12-20T10:00:00Z';
const place = { id: 'p1', name: 'Polska', is_available: true };
const city = { id: 'c1', name: 'Warszawa', country_id: 'p1', countryName: 'Polska', country: 'Polska', is_available: true };
const square = { type: 'Polygon', coordinates: [[[21, 52.2], [21.05, 52.2], [21.05, 52.25], [21, 52.25], [21, 52.2]]] };
const districts = DISTRICTS.map(({ id, name }) => ({ id, name, city_id: 'c1', is_available: true, geojson: square, geometry: square, geo_json: square, lat: 52.22, lng: 21.02 }));
const field = { id: 'f1', field_code: 'hospitals_count', admin_label: 'Лікарні', data_type: 'integer', ui_component: 'input', icon: '🏥', ui_group: 'medicine', source_type: 'osm', osm_key: 'amenity', osm_value: 'hospital', sort_order: 1, is_active: true, is_visible_form: true, is_visible_table: true };
const group = { id: 'medicine', label_key: 'common.categories.medicine', icon: '🏥', sort_order: 1 };
const person = { id: '33333333-3333-4333-8333-333333333333', email: 'person@example.invalid', role: 'admin', plan: 'free', created_at: now, cities: ['c1'], allowed_tabs: ['dashboard'] };

// One text is missing, so that the check of keys has something to offer.
const translations = Object.entries(JSON.parse(readFileSync(new URL('../public/locales/uk.json', import.meta.url), 'utf8'))).slice(1).map(([translation_key, uk]) => ({ translation_key, uk, en: uk, pl: uk }));

const ADMIN = {
  'admin-users-manage:get_all': { users: [person, { ...person, id: USER.id, email: USER.email, role: 'super_admin' }] },
  'admin-users-manage:list_signups': { signups: [{ id: 's1', email: 'visitor@example.invalid', plan: 'premium', note: 'x', language: 'uk', created_at: now }] },
  'admin-stripe-manage': { codes: [{ id: 'promo1', code: 'FIXTURE', active: true, percent_off: 10, times_redeemed: 0, max_redemptions: 5, coupon: { percent_off: 10 } }] },
  'admin-logs-manage:get_ai_logs': { enabled: true, logs: [{ id: 'l1', created_at: now, user_email: USER.email, system_action: 'enabled_ai' }] },
  'admin-logs-manage:get_audit_logs': [{ id: 'a1', created_at: now, admin_id: USER.id, action: 'UPDATE', target_table: 'districts', new_data: { name: 'x' }, old_data: { name: 'y' } }],
  'admin-notifications-manage:get_all': { notifications: [{ id: 'n1', message: 'Fixture', type: 'info', is_active: true, created_at: now }] },
  'admin-feedback-manage:get_messages': [{ id: 'm1', name: 'Fixture', email: 'x@example.invalid', message: 'Hello', status: 'new', type: 'contact', created_at: now }],
  'admin-comments-manage:getComments': [{ id: 'k1', district_id: districts[0].id, user_id: person.id, content: 'Fixture comment', rating: 4, is_hidden: false, created_at: now, districts: { city_id: 'c1' } }],
  'admin-scraper-manage:getRules': [{ id: 'r1', country_code: 'PL', platform: 'otodom', type: 'rent', item_selector: 'x', price_regex: 'x', sqm_regex: 'x', min_price: 700, max_price: 15000, min_sqm: 10, max_sqm: 200, is_active: true, created_at: now }],
  'admin-fields-manage:get_fields': [field], 'admin-fields-manage:get_groups': [group],
  'admin-translations-manage:get_all': translations,
  'admin-geo-list:get_countries': [place], 'admin-geo-list:get_cities': [city], 'admin-geo-list:get_districts': districts,
  'admin-autopilot:overview': { enabled: true, canSwitch: true, waiting: 370, running: null, failed: [{ name: 'Radom', error: 'геопортал відповів 503' }], cities: [
    { id: 'c2', name: 'Toruń', country_id: 'p1', data_state: 'collected', problems: [{ code: 'almost_empty', hide: false, district: 'Starotoruńskie Przedmieście', details: { residents: 114 } }] },
    { id: 'c3', name: 'Kielce', country_id: 'p1', data_state: 'suspicious', problems: [{ code: 'no_districts', hide: false }, { code: 'price_unusual', hide: true, district: 'Barwinek', details: { price: 31000, typical: 9100 } }] }] },
  'admin-cities-list': { cities: [city] }, 'admin-map-data': districts,
  'admin-district-manage:get': { ...districts[0], hospitals_count: 1 }, 'admin-district-manage:get_photo': null,
  'admin-dashboard-stats': { stats: { totalCountries: 1, totalCities: 1, totalDistricts: 3, publishedDistricts: 2, problematicDistricts: [{ id: districts[0].id, name: 'Mokotów', city_id: 'c1', cityName: 'Warszawa' }], outdatedDistricts: [] }, chartData: [{ label: '24.12', value: 1 }] },
};
// The parser server, which the site reaches at its own address when VITE_API_URL is empty.
const PARSER = {
  '/geo/status': { isParsing: false }, '/geo/pbf-files': ['mazowieckie.osm.pbf'], '/geo/find-districts': { districts: [{ name: 'Bemowo' }, { name: 'Bielany' }] },
  '/geo/pending-results': districts.slice(0, 2).map(({ id, name }) => ({ district_id: id, district_name: name, is_available: true, hospitals_count: 2 })),
};
const REST = {
  fields_config: [field], field_groups: [group], admin_profiles: { role: 'super_admin', assigned_cities: [], allowed_tabs: [] },
  user_tracked_districts: [{ id: 't1', country: 'Poland', city: 'Warszawa', district: 'Mokotów', district_id: DISTRICTS[0].id, created_at: now }],
  global_notifications: [{ id: 'n1', message: 'Fixture notice', type: 'info', is_active: true, created_at: now }],
};
const PERSON = { 'cityCountrySelect/popular-cities/Poland': [{ id: '1', city: 'Warszawa', country: 'Poland', is_available: true, districtsCount: 3, visits: 1 }], 'get-billing-history': { invoices: [], data: [] }, 'get-tracked-districts': REST.user_tracked_districts, 'gemini-chat': { reply: 'Fixture' }, 'submit-contact-form': { success: true }, 'get-district-geo': districts };

const COMPARED = JSON.stringify(DISTRICTS.slice(0, 2).map(({ id, name, city, country }) => ({ id, name, city, country })));

async function open(browser, { path, role, tab, dark, step }) {
  const user = role === 'admin' ? { ...USER, app_metadata: { role: 'super_admin' } } : USER;
  const context = await browser.newContext({ locale: 'uk-UA', viewport: { width: 1360, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  const seen = { errors: [], downloads: 0, popups: 0 };
  page.on('pageerror', error => seen.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !/Failed to load resource|WebSocket connection/.test(message.text())) seen.errors.push(message.text().slice(0, 200)); });
  page.on('download', () => { seen.downloads++; });
  page.on('popup', popup => { seen.popups++; popup.close().catch(() => {}); });
  page.on('filechooser', () => { seen.downloads++; });
  const net = await serve(page, { user });
  await page.route('https://fixture.invalid/**', async route => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'OPTIONS') return route.fallback();
    const name = url.pathname.split('/').slice(3).join('/');
    const body = route.request().postDataJSON?.() ?? {};
    const answers = url.pathname.startsWith('/functions/v1/') ? { ...PERSON, ...(role === 'admin' ? ADMIN : {}) } : url.pathname.startsWith('/rest/v1/') ? REST : {};
    const found = answers[`${name}:${body.action}`] ?? answers[name] ?? (name.startsWith('admin-') ? { success: true } : undefined);
    if (found === undefined) return route.fallback();
    net.requests.push({ path: url.pathname, body });
    const single = (route.request().headers().accept ?? '').includes('vnd.pgrst.object');
    return route.fulfill({ json: name.startsWith('admin-') && url.pathname.startsWith('/functions') ? { data: found } : single && Array.isArray(found) ? found[0] : found, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.route(url => url.pathname.startsWith('/geo/'), route => {
    const { pathname } = new URL(route.request().url());
    net.requests.push({ path: pathname });
    return pathname === '/geo/current-log' ? route.fulfill({ body: '[10:00] [INFO] Fixture', contentType: 'text/plain' })
      : route.fulfill({ json: route.request().method() === 'GET' || pathname === '/geo/find-districts' ? PARSER[pathname] ?? {} : { success: true } });
  });
  await page.addInitScript(([key, value, adminTab, theme, owner, compared]) => {
    if (sessionStorage.getItem('prepared')) return;
    sessionStorage.setItem('prepared', 'true');
    if (value) { localStorage.setItem(key, value); localStorage.setItem('city-map:account-owner', owner); localStorage.setItem('comparison_selected_districts', compared); }
    if (adminTab) localStorage.setItem('admin_active_tab', adminTab);
    if (adminTab === 'parser') { localStorage.setItem('parser_country', JSON.stringify({ id: 'p1', name: 'Polska' })); localStorage.setItem('parser_city', JSON.stringify({ id: 'c1', name: 'Warszawa' })); }
    if (theme) localStorage.setItem('theme', theme);
  }, [STORAGE, role === 'guest' ? '' : JSON.stringify(session(user, role === 'admin' ? 'aal2' : 'aal1')), tab ?? '', dark ? 'dark' : '', USER.id, COMPARED]);
  await page.goto(ORIGIN + path);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(500);
  if (step) { await page.getByRole('button', { name: step, exact: true }).click(); await page.waitForTimeout(500); }
  return { page, context, net, seen };
}

const targets = page => page.locator('button:visible:enabled:not(.inset-0), [role=button]:visible, [role=switch]:visible, [role=tab]:visible, a[href]:visible, select:visible, input[type=checkbox]:visible');
const describe = element => element.evaluate(node => `${node.tagName.toLowerCase()} "${(node.getAttribute('aria-label') || node.innerText || node.title || node.getAttribute('href') || node.id || node.className || '').trim().replace(/\s+/g, ' ').slice(0, 60)}"`);
const state = async (page, net, seen) => JSON.stringify([page.url(), net.requests.length, seen.downloads, seen.popups, await page.evaluate(() => {
  const values = [...document.querySelectorAll('input,select,textarea')].map(input => `${input.value}${input.checked}`).join();
  return document.documentElement.outerHTML.length + values + document.body.innerText + [...document.querySelectorAll('[class]')].map(node => node.getAttribute('class')).join('').length + scrollY + document.activeElement?.tagName + document.documentElement.dataset.theme;
}).catch(() => Math.random())]);

const guest = [ROUTES.home, '/map/Poland/Warszawa', `/map/Poland/Warszawa?district=${encodeURIComponent('Mokotów')}`, ROUTES.about, ROUTES.contacts, ROUTES.faq, ROUTES.terms, ROUTES.privacy, ROUTES.subscription, ROUTES.login, ROUTES.register, ROUTES.forgotPassword, '/no-such-page'];
const member = [ROUTES.home, '/map/Poland/Warszawa', `/map/Poland/Warszawa?district=${encodeURIComponent('Mokotów')}`, ROUTES.contacts, ROUTES.subscription, ROUTES.profile, ROUTES.changePassword, ROUTES.stats, ROUTES.comparison, ROUTES.favorites];
// Later steps of the parser, named by the button that opens them.
const uk = JSON.parse(readFileSync(new URL('../public/locales/uk.json', import.meta.url), 'utf8'));
const parserSteps = ['admin_parser.tab.step2_title', 'admin_parser.tab.step3_title', 'admin_parser.steps.parsing_and_results'].map(key => uk[key]);
const PAGES = [...guest.map(path => ({ name: `guest:${path}`, path, role: 'guest' })), ...member.map(path => ({ name: `member:${path}`, path, role: 'member' })),
  ...PERMISSION_SECTIONS.flatMap(section => section.tabs.map(({ id }) => id)).map(tab => ({ name: `admin:${tab}`, path: ROUTES.admin, role: 'admin', tab })),
  ...parserSteps.map(step => ({ name: `admin:parser:${step}`, path: ROUTES.admin, role: 'admin', tab: 'parser', step }))];

const only = process.argv[2];
const browser = await chromium.launch({ channel: process.env.E2E_BROWSER || undefined });
let pressed = 0;
const problems = { all: [], push(text) { this.all.push(text); console.log(`! ${text}`); } };
const queue = PAGES.filter(({ name }) => !only || name.includes(only));
const act = async (element, name) => {
  if (name.startsWith('select')) await element.selectOption({ index: 1 }, { timeout: 3000 });
  else await element.click({ timeout: 3000 });
};
const DIALOG = '[role=dialog]:visible, [role=alertdialog]:visible, dialog[open]:visible';

/** Opens the page, repeats the earlier presses, presses one more element and says what went wrong. */
async function press(target, earlier, index, covered = false) {
  const view = await open(browser, target);
  const label = [target.name];
  try {
    for (const step of earlier) {
      const element = scope(view.page, step.inDialog).nth(step.index);
      label.push(await describe(element));
      await act(element, label.at(-1));
      await view.page.waitForTimeout(400);
    }
    const inDialog = covered || earlier.length > 0;
    const element = scope(view.page, inDialog).nth(index);
    const name = await describe(element);
    label.push(name);
    const shared = !inDialog && await element.evaluate((node, isAdmin) => Boolean(node.closest(isAdmin ? 'aside' : 'header,footer')), target.role === 'admin');
    if (shared && target.path !== ROUTES.home && target.tab !== 'dashboard') return {};
    // The step that is already open has nothing to do.
    if (target.step && name === `button "${target.step}"`) return {};
    if (seenNames.has(label.join(' > '))) return {};
    seenNames.add(label.join(' > '));
    const opened = view.seen.errors.length + view.net.unknown.length;
    const dialogs = await view.page.locator(DIALOG).count();
    const before = await state(view.page, view.net, view.seen);
    await act(element, name);
    await view.page.waitForTimeout(500);
    pressed++;
    const broken = [...view.seen.errors, ...view.net.unknown].slice(opened);
    if (broken.length) problems.push(`${label.join(' > ')} | ${broken.join(' ; ').slice(0, 300)}`);
    else if (await state(view.page, view.net, view.seen) === before) problems.push(`${label.join(' > ')} | nothing happened`);
    if (!inDialog && await view.page.locator(DIALOG).count() > dialogs) return { inside: await scope(view.page, true).count() };
  } catch (error) { problems.push(`${label.join(' > ')} | ${error.message.split('\n')[0].slice(0, 160)}`); }
  finally { await view.context.close(); }
  return {};
}
/** A long list repeats the same buttons. */
const MOST = 60;
const seenNames = new Set();
const scope = (page, inDialog) => targets(inDialog ? page.locator(DIALOG).last() : page);

async function work() {
  for (let target = queue.shift(); target; target = queue.shift()) {
    const first = await open(browser, target);
    // A page that opens with a dialog: only the dialog can be reached.
    const covered = await first.page.locator(DIALOG).count() > 0;
    const count = await scope(first.page, covered).count();
    if (first.seen.errors.length || first.net.unknown.length) problems.push(`${target.name} | on opening | ${[...first.seen.errors, ...first.net.unknown].join(' ; ').slice(0, 300)}`);
    await first.context.close();
    for (let index = 0; index < Math.min(count, MOST); index++) {
      const { inside = 0 } = await press(target, [], index, covered);
      for (let inner = 0; inner < Math.min(inside, MOST); inner++) await press(target, [{ index, inDialog: false }], inner);
    }
    console.log(`${target.name}: ${count}`);
  }
}
await Promise.all([work(), work(), work()]);
await browser.close();
console.log(`\nPressed ${pressed}. Problems: ${problems.all.length}`);
process.exitCode = problems.all.length ? 1 : 0;
