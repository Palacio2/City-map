import { build } from 'esbuild';

let count = 0;
/** Loads one Edge Function with its shared modules; `replace` maps a module name to the source used instead. */
export async function loadHandler(name, replace = {}) {
  let handler;
  globalThis.Deno = { env: { get: () => 'fixture' }, serve: value => { handler = value; } };
  const bundle = await build({ entryPoints: [`supabase/functions/${name}/index.ts`], bundle: true, write: false, format: 'esm', platform: 'node',
    plugins: [{ name: 'fixture', setup(b) {
      for (const [file, contents] of Object.entries(replace)) {
        b.onResolve({ filter: new RegExp(`/${file}\\.ts$`) }, () => ({ path: file, namespace: 'fixture' }));
        b.onLoad({ filter: new RegExp(`^${file}$`), namespace: 'fixture' }, () => ({ contents }));
      }
      b.onResolve({ filter: /^npm:/ }, ({ path }) => ({ path, namespace: 'npm' }));
      b.onLoad({ filter: /.*/, namespace: 'npm' }, () => ({ contents: 'export const createClient=()=>({});export default class{};' }));
    } }] });
  await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}#${count++}`);
  return async (path = '', body) => {
    const response = await handler(new Request(`https://fixture.invalid/functions/v1/${name}${path}`,
      body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }));
    return { status: response.status, body: await response.json() };
  };
}

/** A Supabase query that resolves to `result(table, steps)`; `log` holds the ones that were sent. */
export function queryLog(result) {
  const log = [];
  const start = (name, args) => {
    const steps = [];
    const query = new Proxy({}, { get: (_, method) => method === 'then'
      ? resolve => { log.push({ name, args, steps }); resolve(result(name, steps, args)); }
      : (...values) => { steps.push([method, ...values]); return query; } });
    return query;
  };
  return { log, db: { from: table => start(table), rpc: (name, args) => start(name, args) } };
}
