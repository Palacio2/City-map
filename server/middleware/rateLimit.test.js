import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createRateLimits } from './rateLimit.js';

test('parser polling neither gets blocked during a long job nor uses up the general budget', async t => {
    const app = express();
    app.use(createRateLimits());
    app.use((_req, res) => res.json({ ok: true }));
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
    const status = async path => {
        const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`);
        await response.text();
        return response.status;
    };
    for (let i = 0; i < 160; i++) {
        assert.equal(await status('/api/geo/status'), 200);
        assert.equal(await status('/api/geo/current-log'), 200);
    }
    for (let i = 0; i < 300; i++) assert.equal(await status('/api/geo/pbf-files'), 200);
    assert.equal(await status('/api/geo/pbf-files'), 429);
    assert.equal(await status('/api/geo/status'), 200);
});
