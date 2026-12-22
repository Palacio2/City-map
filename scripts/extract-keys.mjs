/**
 * Collects the translation keys the site uses into extracted_keys.json. The admin panel compares this
 * list with the database, and sync_translations_db.mjs adds the missing keys from it.
 *
 * Usage: npm run extract-keys
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listSourceFiles } from './lib/sourceFiles.mjs';

const SRC_PATH = fileURLToPath(new URL('../src/', import.meta.url));
export const KEYS_FILE = path.join(SRC_PATH, 'features/admin/features/translations/data/extracted_keys.json');

// t('key'), t(`prefix.${value}`) and t(['key', ...]); a prefix ends in "." or "_" and covers all its keys.
const CALL = /(?:^|[^\w$])t\(\s*\[?\s*(['"`])([\w.:]+)(?=\1|\$\{)/g;
const TRANS = /i18nKey=(["'])([\w.:]+)\1/g;

export function extractKeys() {
  const keys = new Set();
  for (const file of listSourceFiles(SRC_PATH, /(?<!\.test)\.tsx?$/)) {
    const source = fs.readFileSync(file, 'utf8');
    for (const pattern of [CALL, TRANS]) {
      for (const [, , key] of source.matchAll(pattern)) if (key.includes('.')) keys.add(key);
    }
  }
  return [...keys].sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const keys = extractKeys();
  fs.writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2));
  console.log(`${keys.length} translation keys and prefixes saved to ${path.relative(process.cwd(), KEYS_FILE)}`);
}
