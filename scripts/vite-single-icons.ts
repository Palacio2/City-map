import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { Plugin } from 'vite';

const IMPORT = /import\s*\{([^}]*)\}\s*from\s*['"]react-icons\/([a-z0-9]+)['"];?/g;
const ONE = /^\0react-icons\/([a-z0-9]+)\/(\w+)$/;
const require = createRequire(import.meta.url);

/**
 * react-icons keeps a whole set in one file, which cannot be divided between pages: the first screen
 * would download the icons of the admin panel too. Here every icon becomes a file of its own.
 */
export function singleIcons(): Plugin {
  const sets = new Map<string, string>();
  const readSet = (set: string) => {
    let code = sets.get(set);
    if (code === undefined) sets.set(set, code = readFileSync(require.resolve(`react-icons/${set}`).replace(/js$/, 'mjs'), 'utf8'));
    return code;
  };

  return {
    name: 'single-icons',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.tsx?$/.test(id) || !code.includes('react-icons/')) return;
      return {
        code: code.replace(IMPORT, (statement, names: string, set: string) => names.split(',').map(name => name.trim()).filter(Boolean)
          .map(name => `import { ${name} } from 'virtual:react-icons/${set}/${name.split(/\s+as\s+/)[0]}';`).join(' ')
          // The number of lines stays, so error reports keep pointing at the right one.
          + '\n'.repeat(statement.split('\n').length - 1)),
        map: null,
      };
    },
    resolveId: id => id.startsWith('virtual:react-icons/') ? `\0${id.slice('virtual:'.length)}` : undefined,
    load(id) {
      const [, set, name] = ONE.exec(id) ?? [];
      if (!name) return;
      const code = readSet(set);
      const start = code.search(new RegExp(`export function ${name} ?\\(`));
      if (start < 0) throw new Error(`No icon ${name} in react-icons/${set}`);
      const next = code.indexOf('export function', start + 1);
      return { code: `import { GenIcon } from 'react-icons/lib';\n${code.slice(start, next < 0 ? undefined : next)}`, map: null, moduleSideEffects: false };
    },
  };
}
