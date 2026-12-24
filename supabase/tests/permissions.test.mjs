import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ALL_PERMISSIONS, PERMISSION_SECTIONS } from '../../shared/permissions.ts';
import { LANGUAGES } from '../../shared/languages.ts';
import { listSourceFiles } from '../../scripts/lib/sourceFiles.mjs';

const root = new URL('../../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const tabs = PERMISSION_SECTIONS.flatMap(section => section.tabs);
const ID = new RegExp(`'((?:${tabs.map(tab => tab.id).join('|')})\\.[a-z_.]+)'`, 'g');
const idsIn = text => [...text.matchAll(ID)].map(([, id]) => id);

/** The newest definition of every function that checks permissions. */
async function currentSqlFunctions() {
  const functions = new Map();
  for (const file of (await readdir(new URL('supabase/migrations/', root))).sort()) {
    const sql = await read(`supabase/migrations/${file}`);
    for (const [body, name] of sql.matchAll(/create or replace function (?:public\.)?(\w+)\([\s\S]*?\$(\w*)\$[\s\S]*?\$\2\$/gi)) {
      functions.set(name, body.includes('allowed_tabs') ? body : '');
    }
  }
  return functions;
}

test('every permission checked in SQL exists in the shared list', async () => {
  const checked = [...await currentSqlFunctions()].flatMap(([name, body]) => idsIn(body).map(id => `${name}: ${id}`));
  assert.ok(checked.length > 10, 'the SQL checks were not found');
  assert.deepEqual(checked.filter(entry => !ALL_PERMISSIONS.includes(entry.split(': ')[1])), []);
});

test('every action is enforced on a server and offered in the panel, and nothing unknown is checked', async () => {
  const load = async (folder, pattern) => (await Promise.all(
    listSourceFiles(fileURLToPath(new URL(folder, root)), pattern).map(file => readFile(file, 'utf8')))).join('\n');
  const server = await load('supabase/functions/', /(?<!\.test)\.ts$/) + await load('server/', /(?<!\.test)\.js$/);
  const actions = tabs.flatMap(tab => tab.actions);
  const enforced = new Set([...server.matchAll(/(?:requireAction|hasAction|requireTab)\(([^;]*?)\);?/g)].flatMap(([call]) => idsIn(call)));
  // The audit only compares texts that every visitor can read, so there is nothing to protect on the server.
  assert.deepEqual(actions.filter(id => !server.includes(`'${id}'`)), ['translations.audit']);
  assert.deepEqual([...enforced].filter(id => !ALL_PERMISSIONS.includes(id)), []);
  const panel = await load('src/features/admin/', /(?<!\.test)\.tsx?$/);
  assert.deepEqual(actions.filter(id => !panel.includes(`'${id}'`)), []);
});

test('every permission has a label in each language', async () => {
  for (const language of LANGUAGES) {
    const texts = JSON.parse(await read(`public/locales/${language}.json`));
    const keys = tabs.flatMap(tab => [`admin_roles.desc.${tab.id}`, ...tab.actions.map(id => `admin_roles.actions.${id.replaceAll('.', '_')}`)]);
    assert.deepEqual(keys.filter(key => !texts[key]), [], language);
  }
});
