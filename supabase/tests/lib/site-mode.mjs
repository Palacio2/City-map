import { readFile } from 'node:fs/promises';

/** esbuild plugin: bundles a function as if a switch of shared/siteConfig.ts was on or off. */
export const siteSwitch = (name, enabled) => ({ name: 'site-switch', setup(b) {
  b.onLoad({ filter: /[\\/]shared[\\/]siteConfig\.ts$/ }, async ({ path }) => {
    const source = await readFile(path, 'utf8');
    const contents = source.replace(new RegExp(`(${name}: boolean = )(true|false)`), `$1${enabled}`);
    if (!contents.includes(`${name}: boolean = ${enabled}`)) throw new Error(name + ' not found');
    return { contents, loader: 'ts' };
  });
} });

export const paymentsMode = enabled => siteSwitch('PAYMENTS_ENABLED', enabled);
