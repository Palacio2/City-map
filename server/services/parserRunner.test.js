import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { RunParserSchema } from '../schemas/parserSchema.js';
import { parseRequest } from '../utils/parseRequest.js';

const saved = [];
let run;
globalThis.runnerFixture = {
    queueService: {
        acquire: async config => { config.jobId = 'job'; config.leaseToken = 'lease'; return true; },
        save: async config => { saved.push([config.status, config.error]); },
        heartbeat: async () => {},
    },
    createJobLogger: () => ({ log() {}, error() {}, forceFlush: async () => {} }),
    runUniversalParser: config => run(config),
};
const bundle = await build({ entryPoints: [fileURLToPath(new URL('./parserRunner.js', import.meta.url))], bundle: true, write: false, format: 'esm', platform: 'node',
    plugins: [{ name: 'fixture', setup(b) {
        b.onResolve({ filter: /(queueService|logger|parserCore)\.js$/ }, () => ({ path: 'fixture', namespace: 'fixture' }));
        b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const {queueService,createJobLogger,runUniversalParser}=globalThis.runnerFixture;' }));
    } }] });
const { startParserJob, interruptActiveJobs } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const settle = () => new Promise(resolve => setImmediate(resolve));

test('shutdown releases a running job once, so the parser is not busy until the lease expires', async () => {
    let abort;
    let sources;
    run = config => { sources = config.enabledSources; return new Promise((_, reject) => { abort = reject; }); };
    assert.equal(await startParserJob({ cityName: 'City', useOSM: true, useGUS: true }), true);
    assert.deepEqual(sources, ['osm', 'osm_pbf', 'gus']);
    await interruptActiveJobs();
    assert.equal(saved.length, 1);
    assert.equal(saved[0][0], 'failed');
    abort(new Error('Parser lease lost'));
    await settle();
    assert.equal(saved.length, 1);
});

test('a parser failure is recorded with its reason and leaves nothing to interrupt', async () => {
    saved.length = 0;
    run = async () => { throw new Error('PBF is broken'); };
    await startParserJob({ cityName: 'City', enabledSources: ['osm'] });
    await settle();
    await interruptActiveJobs();
    assert.deepEqual(saved, [['failed', 'PBF is broken']]);
});

test('invalid parser input is a 400 that names the rejected field', () => {
    assert.throws(() => parseRequest(RunParserSchema, { cityName: '' }), error => {
        assert.equal(error.status, 400);
        assert.deepEqual(error.details.map(issue => issue.path), [['cityName']]);
        return true;
    });
});
