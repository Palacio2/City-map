/**
 * Adds the translation keys used in the code to the `translations` table and lists the unused ones.
 *
 * Usage: node scripts/sync_translations_db.mjs [--apply] [--delete]
 *   without flags  only show the difference
 *   --apply        write to the database behind .env; it is the live one, so agree with the owner first
 *   --delete       with --apply: also delete unused keys (irreversible)
 */
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { byLanguage } from '../shared/languages.ts';
import { resolveSupabaseKey } from '../shared/supabaseKeys.ts';
import { extractKeys } from './extract-keys.mjs';

dotenv.config();
dotenv.config({ path: fileURLToPath(new URL('../server/.env', import.meta.url)) });

const apply = process.argv.includes('--apply');
const deleteUnused = process.argv.includes('--delete');
const BATCH = 500;

const url = process.env.VITE_SUPABASE_URL;
const key = resolveSupabaseKey(name => process.env[name], 'secret');
if (!url || !key) throw new Error('VITE_SUPABASE_URL and the Supabase secret key are required in .env or server/.env');
const table = () => createClient(url, key).from('translations');

async function databaseKeys() {
  const keys = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await table().select('translation_key').order('translation_key').range(from, from + 999);
    if (error) throw error;
    keys.push(...data.map(row => row.translation_key));
    if (data.length < 1000) return keys;
  }
}

async function inBatches(keys, save) {
  for (let i = 0; i < keys.length; i += BATCH) {
    const { error } = await save(keys.slice(i, i + BATCH));
    if (error) throw error;
  }
}

const isPrefix = value => /[._]$/.test(value);
const used = extractKeys();
const exact = new Set(used);
const prefixes = used.filter(isPrefix);
const stored = await databaseKeys();
const missing = used.filter(value => !isPrefix(value) && !stored.includes(value));
const unused = stored.filter(value => !exact.has(value) && !prefixes.some(prefix => value.startsWith(prefix)));

console.log(`Missing in the database (${missing.length}):`, missing);
console.log(`Unused in the code (${unused.length}):`, unused);
if (!apply) console.log('Nothing was changed. Add --apply to write to the database.');
else {
  await inBatches(missing, keys => table().insert(keys.map(translation_key => ({ translation_key, ...byLanguage(() => '') }))));
  if (deleteUnused) await inBatches(unused, keys => table().delete().in('translation_key', keys));
  console.log(`Added ${missing.length}, deleted ${deleteUnused ? unused.length : 0}.`);
}
