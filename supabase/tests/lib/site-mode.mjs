import { readFile } from 'node:fs/promises';

/** esbuild plugin: bundles a function as if shared/siteConfig.ts had payments switched on or off. */
export const paymentsMode = enabled => ({ name: 'payments-mode', setup(b) {
  b.onLoad({ filter: /[\\/]shared[\\/]siteConfig\.ts$/ }, async ({ path }) => {
    const source = await readFile(path, 'utf8');
    const contents = source.replace(/(PAYMENTS_ENABLED: boolean = )(true|false)/, `$1${enabled}`);
    if (!contents.includes(`PAYMENTS_ENABLED: boolean = ${enabled}`)) throw new Error('PAYMENTS_ENABLED not found');
    return { contents, loader: 'ts' };
  });
} });
