import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES } from './languages.ts';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extractKeys, KEYS_FILE } from '../scripts/extract-keys.mjs';
import { listSourceFiles } from '../scripts/lib/sourceFiles.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const locale = language => read(new URL(`../public/locales/${language}.json`, import.meta.url));

test('the list of keys used by the code is current (npm run extract-keys)', () => {
  assert.deepEqual(read(KEYS_FILE), extractKeys());
});
test('every key used by the code has a text in all languages', () => {
  const keys = extractKeys().filter(key => !/[._]$/.test(key));
  for (const language of LANGUAGES) {
    const texts = locale(language);
    assert.deepEqual(keys.filter(key => !texts[key]), [], language);
  }
});
test('keys that reach the page through variables or the server are not reported as unused', () => {
  const keys = new Set(extractKeys());
  for (const key of ['payment.errors.already_active', 'billing.manage_billing', 'admin_panel.tips.1', 'average_salary', 'unemployment_rate', 'terms.sections']) {
    if (key in locale('uk')) assert.ok(keys.has(key), key);
  }
});
test('pages for visitors use no texts of the admin panel, which they do not download', () => {
  const files = listSourceFiles(fileURLToPath(new URL('../src/', import.meta.url)), /(?<!\.test)\.tsx?$/).filter(file => !/features[\\/]admin[\\/]/.test(file));
  assert.deepEqual(files.filter(file => /['"`]admin(_\w+)?\.[\w$]/.test(readFileSync(file, 'utf8'))), []);
});
