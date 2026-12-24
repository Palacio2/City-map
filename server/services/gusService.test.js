import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
let failAll = false, values = {}, requested = [];
const unit = (name, id, kind = '1') => ({ name, id, kind, level: 6, parentId: id + '-powiat' });
let units = [unit('Fixture', 'fixture')];
globalThis.gusHttp = { get: async url => {
  if (failAll) throw new Error('Fixture unavailable');
  requested.push(url);
  const variable = new URL(url).searchParams.get('var-id');
  if (!variable) return { data: { results: units } };
  if (!(variable in values)) throw new Error('Variable unavailable');
  return { data: { results: [{ values: [{ year: 2025, val: values[variable] }] }] } };
} };
const bundle = await build({ entryPoints: [fileURLToPath(new URL('../countries/pl/gusService.js',import.meta.url))], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'fixture', setup(b) {
    b.onResolve({ filter: /parserHttp\.js$/ }, () => ({ path: 'http', namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const parserHttp=globalThis.gusHttp;' }));
  } }],
});
const { fetchCityMacroStats } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
test('GUS outages and missing population never emit a destructive zero', async () => {
  failAll = true;
  await assert.rejects(fetchCityMacroStats('Fixture'), /unavailable/);
  failAll = false; values = { 60270: 0, 64428: null };
  const stats = await fetchCityMacroStats('Fixture');
  assert.equal(stats.population, null);
  assert.equal(stats.salary, null);
  assert.deepEqual(Object.keys(stats).sort(), ['population', 'salary', 'unemployment']);
  assert.equal(stats.unemployment, 0);
  values = { 1645341: 12.345 };
  assert.equal((await fetchCityMacroStats('Fixture')).population, 12345);
});
test('figures come from the named city and its powiat, never from another unit', async () => {
  failAll = false; values = { 1645341: 1, 64428: 2, 60270: 3 };
  const unitsAsked = async () => {
    requested = [];
    await fetchCityMacroStats('Warszawa');
    return [...new Set(requested.slice(1).map(url => new URL(url).pathname.split('/').at(-1)))].sort();
  };
  units = [unit('Bochnia', 'other'), unit('M.st.Warszawa do 2001', 'closed'), unit('Warszawa - Wawer do 2001', 'part'), unit('M.st.Warszawa od 2002', 'city')];
  assert.deepEqual(await unitsAsked(), ['city', 'city-powiat']);
  assert.match(requested[0], /units\/search\?name=Warszawa&level=6/);
  units = [unit('Warszawa', 'rural', '2')];
  await assert.rejects(fetchCityMacroStats('Warszawa'), /не знайдено/);
  units = [unit('Warszawa', 'a'), unit('Warszawa', 'b')];
  await assert.rejects(fetchCityMacroStats('Warszawa'), /кілька/);
});
