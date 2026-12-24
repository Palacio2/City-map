import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertPropertyUrl, isPublicIPv4, resolvePublicIPv4 } from './outboundPolicy.js';
import { assertParserApiUrl } from './parserHttp.js';
import { RunParserSchema } from '../schemas/parserSchema.js';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

test('property URLs reject host confusion, local IPs, protocols, credentials and ports', () => {
    for (const url of ['http://otodom.pl/', 'https://otodom.pl.evil.test/', 'https://evil.test/?otodom.pl',
        'https://otodom.pl@localhost/', 'https://user:pass@otodom.pl/', 'https://otodom.pl:444/',
        'file:///etc/passwd', 'https://127.1/', 'https://2130706433/', 'https://[::1]/', 'https://otodom.pl./']) {
        assert.throws(() => assertPropertyUrl(url), undefined, url);
        assert.equal(RunParserSchema.safeParse({ cityName: 'Warsaw', propertyUrls: { id: url } }).success, false);
    }
    assert.equal(assertPropertyUrl('https://www.otodom.pl/pl/wyniki?x=1'), 'https://www.otodom.pl/pl/wyniki?x=1');
});

test('outbound DNS fails closed for private, mixed, reserved and IPv6 answers', async () => {
    for (const address of ['0.0.0.0', '10.1.2.3', '100.64.0.1', '127.0.0.1', '169.254.169.254',
        '172.16.1.1', '192.168.1.1', '192.0.2.1', '198.18.0.1', '198.51.100.1', '203.0.113.1',
        '224.0.0.1', '255.255.255.255', '::1', '::ffff:127.0.0.1']) {
        assert.equal(isPublicIPv4(address), false, address);
        await assert.rejects(resolvePublicIPv4('www.otodom.pl', async () => ['8.8.8.8', address]));
    }
    assert.equal(await resolvePublicIPv4('www.otodom.pl', async () => ['8.8.8.8']), '8.8.8.8');
    await assert.rejects(resolvePublicIPv4('www.otodom.pl', async () => []));
    await assert.rejects(resolvePublicIPv4('www.otodom.pl', async () => { throw new Error('DNS unavailable'); }));
    await assert.rejects(resolvePublicIPv4('127.0.0.1', () => assert.fail('must not resolve')));
});

test('fixed parser APIs reject arbitrary hosts and non-HTTPS URLs', () => {
    for (const url of ['https://evil.test/', 'https://api.waqi.info@127.0.0.1/', 'http://bdl.stat.gov.pl/',
        'https://overpass-api.de:8443/', 'https://api.waqi.info.evil.test/']) {
        assert.throws(() => assertParserApiUrl(url));
    }
    assert.equal(assertParserApiUrl('https://overpass-api.de/api/interpreter'), 'https://overpass-api.de/api/interpreter');
});

test('API transport disables redirects/proxy environment and installs validated socket lookup', async () => {
    const result = await build({ entryPoints: [fileURLToPath(new URL('./parserHttp.js', import.meta.url))],
        bundle: true, write: false, format: 'esm', platform: 'node', plugins: [{ name: 'fake-http', setup(b) {
            b.onResolve({ filter: /^axios$/ }, () => ({ path: 'axios', namespace: 'fake' }));
            b.onLoad({ filter: /.*/, namespace: 'fake' }, () => ({ contents: `export default {create(options) {
                return {get(url) { return {url, options}; }, post(url) { return {url, options}; }};
            }};` }));
        } }] });
    const { parserHttp } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
    for (const method of ['get', 'post']) {
        assert.throws(() => parserHttp[method]('https://localhost/'));
        const { options } = parserHttp[method]('https://api.waqi.info/');
        assert.equal(options.proxy, false);
        assert.equal(options.maxRedirects, 0);
        assert.equal(typeof options.httpsAgent.options.lookup, 'function');
        assert.ok(options.timeout > 0 && options.maxContentLength > 0);
        options.httpsAgent.destroy();
    }
});
