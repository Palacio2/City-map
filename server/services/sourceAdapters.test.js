import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

// Real adapters are bundled in memory; only network, browser and database I/O are replaced.
const io = globalThis.sourceFixture = {};
const fakes = {
    'parserHttp.js': 'export const parserHttp={get:(...a)=>globalThis.sourceFixture.get(...a),post:(...a)=>globalThis.sourceFixture.post(...a)};',
    'logger.js': 'export const logger={info(){},error(){}};',
    'supabase.js': 'export const supabase={from:()=>{const q={select:()=>q,eq:()=>q,single:async()=>({data:{min_price:700,max_price:15000}})};return q;}};',
    'async-retry': 'export default async(run,{retries})=>{for(let i=1;;i++){try{return await run(null,i);}catch(e){if(e.bail||i>retries)throw e;}}};',
    'dotenv/config': '',
};
async function load(path, rentEnabled = true) {
    const result = await build({ entryPoints: [fileURLToPath(new URL(path, import.meta.url))], bundle: true, write: false, format: 'esm', platform: 'node',
        plugins: [{ name: 'isolate-io', setup(b) {
            b.onLoad({ filter: /siteConfig\.ts$/ }, () => ({ contents: `export const RENT_PRICES_ENABLED=${rentEnabled};` }));
            b.onResolve({ filter: /.*/ }, args => {
                const name = Object.keys(fakes).find(key => args.path === key || args.path.endsWith('/' + key));
                return name && { path: name, namespace: 'fake' };
            });
            b.onLoad({ filter: /.*/, namespace: 'fake' }, args => ({ contents: fakes[args.path] }));
        } }] });
    return import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'));
}
const { waqiAdapter } = await load('./sources/waqiAdapter.js');
const { rcnAdapter } = await load('./sources/rcnAdapter.js');
const { scraperAdapter } = await load('./sources/scraperAdapter.js');
const { findDistrictsOnOverpass } = await load('./sources/overpassDistricts.js');

let logs;
const logger = { log: (message, status) => logs.push([message, status]) };
beforeEach(() => { logs = []; process.env.WAQI_TOKEN = 'fixture'; });

test('unknown air quality stays unknown instead of becoming a perfect zero', async () => {
    const districtsData = [{ district_id: 'd', name: 'D', geojson: { type: 'Polygon', coordinates: [[[20, 50], [22, 50], [22, 52], [20, 50]]] } }];
    let requested;
    const run = async respond => {
        io.get = async url => { requested = url; return respond(); };
        return (await waqiAdapter.fetchData({ districtsData }, [], logger)).d.aqi;
    };
    assert.equal(await run(() => { throw new Error('timeout'); }), null);
    assert.equal(await run(() => ({ data: { status: 'ok', data: { aqi: '-' } } })), null);
    assert.equal(await run(() => ({ data: { status: 'error', data: 'Over quota' } })), null);
    assert.ok(logs.every(([, status]) => status === 'WARNING'));
    assert.equal(await run(() => ({ data: { status: 'ok', data: { aqi: 42 } } })), 42);
    assert.match(requested, /geo:51;21\//); // latitude first, unlike GeoJSON
    delete process.env.WAQI_TOKEN;
    assert.equal(await run(() => assert.fail('no request without a token')), null);
});

const location = 'malopolskie/krakow/krakow/krakow/debniki';
const rentUrl = `https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/${location}?limit=36`;
const listing = (id, value, extra = {}) => ({ id, transaction: 'RENT', estate: 'FLAT', totalPrice: { value, currency: 'PLN' },
    location: { reverseGeocoding: { locations: [{ id: location }] } }, ...extra });
const page = items => ({ data: `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { data: { searchAds: { items, pagination: { totalPages: 1 } } } } } })}</script>` });
const scrape = (adapter = scraperAdapter) => adapter.fetchData({ districts: [{ id: 'd', name: 'D' }], propertyUrls: { d: rentUrl } }, [], logger);

test('rent counts only flats of the district within the price limits', async () => {
    let requested;
    io.get = async url => { requested = url; return page([listing(1, 2000), listing(2, 2200), listing(3, 2400), listing(4, 20), listing(3, 2400),
        listing(5, 9000, { location: { reverseGeocoding: { locations: [{ id: 'other' }] } } }), listing(6, 9000, { estate: 'INVESTMENT' }), listing(7, 9000, { totalPrice: null })]); };
    assert.deepEqual(await scrape(), { d: { rent: { avgPrice: 2200 } } });
    assert.match(requested, /wynajem.*debniki\?limit=72&page=1$/);
    io.get = async () => page([listing(1, 2000)]);
    assert.deepEqual(await scrape(), { d: { rent: { avgPrice: null } } });
});

test('failed rent requests are retried and never reported as a price', async () => {
    let attempts = 0;
    io.get = async () => { attempts++; return { data: '<html>changed</html>' }; };
    assert.deepEqual(await scrape(), {});
    assert.equal(attempts, 3);
    assert.ok(logs.some(([message, status]) => status === 'ERROR' && message.includes('формат')));
});

test('a district unknown to Otodom is asked for once', async () => {
    let attempts = 0;
    io.get = async () => { attempts++; throw Object.assign(new Error('404'), { response: { status: 404 } }); };
    assert.deepEqual(await scrape(), {});
    assert.equal(attempts, 1);
    assert.ok(logs.some(([message, status]) => status === 'ERROR' && message.includes('виправте посилання')));
});

test('the rent switch stops every request to Otodom', async () => {
    const { scraperAdapter: disabled } = await load('./sources/scraperAdapter.js', false);
    io.get = () => assert.fail('no request while rent is off');
    assert.deepEqual(await scrape(disabled), {});
});

const flat = (id, price, area, extra = {}) => {
    const tags = { gid: id, TRAN_LOKALNY_ID_IIP: 't' + id, TRAN_RODZAJ_TRANS: 'wolnyRynek', LOK_FUNKCJA: 'mieszkalna', NIER_UDZIAL: '1/1',
        LOK_POW_UZYT: area, LOK_CENA_BRUTTO: '', TRAN_CENA_BRUTTO: price, ...extra };
    return `<ms:lokale gml:id="${id}"><gml:pos>245317.147953 570256.323123</gml:pos>${Object.entries(tags).map(([key, value]) => `<ms:${key}>${value}</ms:${key}>`).join('')}</ms:lokale>`;
};
test('RCN prices come from market sales of whole flats inside the district', async () => {
    const requests = [];
    const sales = Array.from({ length: 10 }, (_, i) => flat(`s${i}`, 1000000, 50));
    let total;
    let rows = [...sales, flat(6, 9000000, 50, { TRAN_RODZAJ_TRANS: 'sprzedazZBonifikata' }), flat(7, 9000000, 50, { NIER_UDZIAL: '1/2' }),
        flat(8, 2000000, 50, { TRAN_LOKALNY_ID_IIP: 'pair' }), flat(9, 2000000, 50, { TRAN_LOKALNY_ID_IIP: 'pair', LOK_FUNKCJA: 'garaz' })];
    io.get = async url => {
        requests.push(url);
        if (url.includes('units/search')) return { data: { results: [{ id: '011212161011', name: 'Kraków', kind: '1', level: 6, parentId: 'p' }] } };
        if (url.includes('resultType=hits')) return { data: `<wfs:FeatureCollection numberMatched="${total ?? rows.length}">` };
        return { data: '<wfs:FeatureCollection>' + rows.join('') };
    };
    const config = box => ({ cityName: 'Kraków', districtsData: [{ district_id: 'd', name: 'D', geojson: { type: 'Polygon', coordinates: [box] } }] });
    const krakow = [[19.9, 50], [20.1, 50], [20.1, 50.1], [19.9, 50.1], [19.9, 50]];
    assert.deepEqual(await rcnAdapter.fetchData(config(krakow), [], logger), { d: { average_sale_price_sqm: 20000 } });
    const query = decodeURIComponent(requests[1]);
    assert.match(query, />1261</);
    assert.match(query, new RegExp(`LessThanOrEqualTo>.*DOK_DATA.*>${new Date().toISOString().slice(0, 10)}<`));
    assert.deepEqual(await rcnAdapter.fetchData(config(krakow.map(([lon, lat]) => [lon + 1, lat])), [], logger), {});
    rows = sales.slice(0, 9);
    assert.deepEqual(await rcnAdapter.fetchData(config(krakow), [], logger), {});

    // Contracts without a location are counted but not returned: a short page is not the last one.
    requests.length = 0;
    [rows, total] = [sales, 1500];
    await rcnAdapter.fetchData(config(krakow), [], logger);
    assert.equal(requests.filter(url => url.includes('startIndex')).length, 2);

    // The register often drops a connection: the request is repeated and no price is lost.
    total = undefined;
    const answer = io.get;
    let dropped = 0;
    io.get = async url => {
        if (url.includes('rcn') && dropped++ === 0) throw Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' });
        return answer(url);
    };
    assert.deepEqual(await rcnAdapter.fetchData(config(krakow), [], logger), { d: { average_sale_price_sqm: 20000 } });
    assert.ok(dropped > 1);
});

test('counties write a whole share in their own words', async () => {
    const shares = ['1/1 - własność,89/10000 - współwłasność', 'Własność : 1/1Udział związany : 1/2'];
    const parts = ['1/12', '1/2 - własność', 'Własność : 1/2Udział związany : 1/1'];
    const rows = [...Array.from({ length: 10 }, (_, i) => flat(`w${i}`, 1000000, 50, { NIER_UDZIAL: shares[i % 2] })), ...Array.from({ length: 30 }, (_, i) => flat(`p${i}`, 250000, 50, { NIER_UDZIAL: parts[i % 3] }))];
    io.get = async url => ({ data: url.includes('resultType=hits') ? '<wfs:FeatureCollection numberMatched="40">' : '<wfs:FeatureCollection>' + rows.join('') });
    const districtsData = [{ district_id: 'd', name: 'D', geojson: { type: 'Polygon', coordinates: [[[19.9, 50], [20.1, 50], [20.1, 50.1], [19.9, 50.1], [19.9, 50]]] } }];
    assert.deepEqual(await rcnAdapter.fetchData({ bdlUnit: { id: '011212161011' }, districtsData }, [], logger), { d: { average_sale_price_sqm: 20000 } });

    io.get = async () => { throw new Error('register is down'); };
    assert.deepEqual(await rcnAdapter.fetchData({ bdlUnit: { id: '011212161011' }, districtsData }, [], logger), {});
    await assert.rejects(rcnAdapter.fetchData({ bdlUnit: { id: '011212161011' }, districtsData, needsSales: true }, [], logger), /is down/);
});

test('a busy state map service is asked again with a pause, and its answer is named when it stays busy', async () => {
    const { askGeoportal } = await load('./geoportal.js');
    const pauses = [];
    const pause = async ms => { pauses.push(ms); };
    const answers = ['<ServiceException>busy</ServiceException>', '<wfs:FeatureCollection>'];
    io.get = async () => ({ data: answers.shift() });
    assert.equal(await askGeoportal('x', pause), '<wfs:FeatureCollection>');
    assert.deepEqual(pauses, [3000]);
    io.get = async () => ({ data: '<html>busy</html>' });
    await assert.rejects(askGeoportal('x', pause), /html>busy/);
});

test('Overpass runtime errors and non-JSON answers fall through to the next mirror', async () => {
    const answers = [{ remark: 'runtime error: Query timed out', elements: [] }, '<html>busy</html>',
        { elements: [{ tags: { name: 'B', admin_level: '9' } }, { tags: { name: 'A', admin_level: '9' } }, { tags: { name: 'Other', admin_level: '10' } }] }];
    io.post = async () => ({ data: answers.shift() });
    assert.deepEqual(await findDistrictsOnOverpass('City'), [{ name: 'A' }, { name: 'B' }]);
    io.post = async () => ({ data: { remark: 'runtime error: out of memory', elements: [] } });
    await assert.rejects(findDistrictsOnOverpass('City'), /out of memory/);
    io.post = async () => ({ data: { elements: [] } });
    assert.deepEqual(await findDistrictsOnOverpass('City'), []);
});
