import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const MAP_PAGE = '/src/features/districtMap/pages/DistrictMap.tsx';
/** Alphabets that the texts of a language need; Polish names of districts appear in every language. */
const FONTS = {
  uk: ['manrope-latin-wght', 'manrope-cyrillic-wght', 'lora-latin-wght', 'lora-cyrillic-wght'],
  pl: ['manrope-latin-wght', 'manrope-latin-ext-wght', 'lora-latin-wght', 'lora-latin-ext-wght'],
  en: ['manrope-latin-wght', 'lora-latin-wght'],
};

/** Two fifths of the texts belong to the admin panel, and visitors must not download them. */
function divideTexts(directory: string) {
  for (const file of readdirSync('public/locales').filter(name => name.endsWith('.json'))) {
    const texts = Object.entries(JSON.parse(readFileSync(`public/locales/${file}`, 'utf8')) as Record<string, string>);
    const save = (name: string, isAdmin: boolean) =>
      writeFileSync(join(directory, name), JSON.stringify(Object.fromEntries(texts.filter(([key]) => /^admin[._]/.test(key) === isAdmin))));
    save(file, false);
    save(`admin.${file}`, true);
  }
}

/** Tells public/boot.js the built names of the files that the first screen needs. */
export function firstScreen(): Plugin {
  // Changes with the texts, so a browser may keep them and still never shows old ones after a release.
  const hash = createHash('sha256');
  for (const file of readdirSync('public/locales').sort()) hash.update(readFileSync(`public/locales/${file}`));
  const localesVersion = hash.digest('hex').slice(0, 8);

  return {
    name: 'first-screen',
    apply: 'build',
    config: () => ({ define: { 'import.meta.env.VITE_LOCALES_VERSION': JSON.stringify(localesVersion) } }),
    // The files of public/ are already copied by now.
    writeBundle: ({ dir }) => { if (dir) divideTexts(join(dir, 'locales')); },
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html;
        const chunks = Object.values(bundle).flatMap(file => file.type === 'chunk' ? [file] : []);
        const page = chunks.find(chunk => chunk.facadeModuleId?.replaceAll('\\', '/').endsWith(MAP_PAGE));
        if (!page) throw new Error(`No separate file for ${MAP_PAGE}`);

        const needed = new Set<string>();
        const collect = (name: string) => {
          if (needed.has(name)) return;
          needed.add(name);
          chunks.find(chunk => chunk.fileName === name)?.imports.forEach(collect);
        };
        collect(page.fileName);

        const font = (start: string) => {
          const file = Object.keys(bundle).find(name => name.startsWith(`assets/${start}`) && name.endsWith('.woff2'));
          if (!file) throw new Error(`No font ${start}`);
          return `/${file}`;
        };
        const files = {
          locales: localesVersion,
          fonts: Object.fromEntries(Object.entries(FONTS).map(([language, names]) => [language, names.map(font)])),
          map: [...needed].map(name => `/${name}`).filter(href => !html.includes(href)),
        };
        return html.replace('<script src="/boot.js"></script>', script => `<script type="application/json" id="first-screen">${JSON.stringify(files)}</script>\n    ${script}`);
      },
    },
  };
}
