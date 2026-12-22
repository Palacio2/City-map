import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

// Real adapters are bundled in memory; only network, browser and database I/O are replaced.
const io = globalThis.sourceFixture = {};
const fakes = {
    'parserHttp.js': 'export const parserHttp={get:(...a)=>globalThis.sourceFixture.get(...a),post:(...a)=>globalThis.sourceFixture.post(...a)};',
    'logger.js': 'export const logger={info(){},error(){}};',
    'supabase.js': 'export const supabase={from:()=>{const q={select:()=>q,eq:()=>q,single:async()=>({data:{item_selector:"li"}})};return q;}};',
    'browser.js': 'export const launchBrowser=async()=>globalThis.sourceFixture.browser;',
    'listingPage.js': 'export const randomDelay=async()=>{},autoScroll=async()=>{},acceptCookies=async()=>{},extractListings=async page=>globalThis.sourceFixture.listings(page.url);',
    'scraperPagePolicy.js': 'export const protectScraperPage=async()=>async()=>{};',
    'async-retry': 'export default async(run,{retries})=>{for(let i=1;;i++){try{return await run(null,i);}catch(e){if(i>retries)throw e;}}};',
    'dotenv/config': '',
};
async function load(path) {
    const result = await build({ entryPoints: [fileURLToPath(new URL(path, import.meta.url))], bundle: true, write: false, format: 'esm', platform: 'node',
        plugins: [{ name: 'isolate-io', setup(b) {
            b.onResolve({ filter: /.*/ }, args => {
                const name = Object.keys(fakes).find(key => args.path === key || args.path.endsWith('/' + key));
                return name && { path: name, namespace: 'fake' };
            });
            b.onLoad({ filter: /.*/, namespace: 'fake' }, args => ({ contents: fakes[args.path] }));
        } }] });
    return import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'));
}
const { waqiAdapter } = await load('./sources/waqiAdapter.js');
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

const sale = 'https://www.otodom.pl/pl/wyniki/sprzedaz/x';
function browserFixture(failNavigation) {
    const visits = [];
    io.browser = { close: async () => {}, createBrowserContext: async () => ({ close: async () => {}, newPage: async () => ({
        setUserAgent: async () => {}, setViewport: async () => {}, waitForSelector: async () => {}, close: async () => {},
        async goto(url) { this.url = url; visits.push(url); if (failNavigation(url)) throw new Error('Navigation timeout'); },
    }) }) };
    return visits;
}
const scrape = () => scraperAdapter.fetchData({ districts: [{ id: 'd', name: 'D' }], districtsData: [], propertyUrls: { d: sale } }, [], logger);

test('failed scraping is retried and never reported as zero prices', async () => {
    const visits = browserFixture(() => true);
    assert.deepEqual(await scrape(), {});
    assert.equal(visits.length, 6); // sale and rent, three attempts
    assert.ok(logs.some(([message]) => message.includes('вичерпані')));
});

test('one failed half keeps the other, and an empty listing has no price', async () => {
    browserFixture(url => url.includes('/wynajem/'));
    io.listings = url => url.includes('page=1') ? { prices: [100, 300], sqm: [10, 20] } : { prices: [], sqm: [] };
    assert.deepEqual(await scrape(), { d: { sale: { avgPrice: 200, avgSqm: 15 }, rent: { avgPrice: null, avgSqm: null } } });
    browserFixture(() => false);
    io.listings = () => ({ prices: [], sqm: [] });
    assert.deepEqual((await scrape()).d.sale, { avgPrice: null, avgSqm: null });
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
