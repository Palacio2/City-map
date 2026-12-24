// Writes the letters of Supabase Auth to supabase/templates. With --check only tells whether they are up to date.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { AUTH_EMAILS } from './lib/authEmails.mjs';

const FOLDER = path.resolve(import.meta.dirname, '../supabase/templates');
const files = new Map(AUTH_EMAILS.map(({ name, html }) => [`${name}.html`, html]));
files.set('subjects.json', `${JSON.stringify(Object.fromEntries(AUTH_EMAILS.map(({ name, subject }) => [name, subject])), null, 2)}\n`);

const read = file => { try { return readFileSync(path.join(FOLDER, file), 'utf8').replaceAll('\r\n', '\n'); } catch { return null; } };

if (process.argv.includes('--check')) {
  const stale = [...files].filter(([file, text]) => read(file) !== text).map(([file]) => file);
  if (stale.length > 0) {
    console.error(`Run npm run build:emails, these letters are out of date: ${stale.join(', ')}`);
    process.exit(1);
  }
} else {
  mkdirSync(FOLDER, { recursive: true });
  for (const [file, text] of files) writeFileSync(path.join(FOLDER, file), text);
}
