import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';

const BASELINE_BEFORE = '20261222120000';
const directory = new URL('../../migrations/', import.meta.url);

/** The parts of Supabase that the schema refers to, with its default grants. */
const PLATFORM = `
create role anon; create role authenticated; create role service_role bypassrls;
create extension "uuid-ossp";
create schema auth; create schema storage;
grant usage on schema auth, storage, public to anon, authenticated, service_role;
create table auth.users(id uuid primary key, email text, raw_app_meta_data jsonb, raw_user_meta_data jsonb,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade);
create table auth.refresh_tokens(id bigserial primary key, user_id text, session_id uuid references auth.sessions on delete cascade);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt()->>'sub', '')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt()->>'role' $$;
create table storage.buckets(id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text, owner_id text);
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;
grant all on all tables in schema storage to anon, authenticated, service_role;
insert into storage.buckets(id, name, public) values ('feedback_images', 'feedback_images', false), ('district-photos', 'district-photos', true), ('avatars', 'avatars', true);
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
set check_function_bodies = off;`;

/** The dump has no function grants and no RLS switches, so both are repeated from the older migrations. */
async function olderAccessRules(db, names) {
  await db.exec(`do $$ declare t text; begin
    for t in select tablename from pg_tables where schemaname = 'public' loop execute format('alter table public.%I enable row level security', t); end loop;
  end $$`);
  for (const name of names) {
    const sql = await readFile(new URL(name, directory), 'utf8');
    for (const [statement] of sql.matchAll(/^(?:revoke|grant)\s[^;]*?\son\s+function\s[^;]*;|^do \$\$[^$]*?(?:revoke|grant) all on function[^$]*\$\$;/gim)) {
      // A function that a later migration removed or replaced is not in the dump.
      await db.exec(statement).catch(error => { if (!/does not exist/.test(error.message)) throw error; });
    }
  }
}

/** A database with the released structure and every newer migration applied in order. */
export async function fullSchema() {
  const db = new PGlite({ extensions: { uuid_ossp } });
  const names = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort();
  await db.exec(PLATFORM);
  await db.exec(await readFile(new URL('../fixtures/schema-2026-12-22.sql', import.meta.url), 'utf8'));
  await olderAccessRules(db, names.filter(name => name < BASELINE_BEFORE));
  // Upload limits are rows, which the dump does not contain.
  const storage = await readFile(new URL('20261004071006_harden_storage_access.sql', directory), 'utf8');
  for (const [statement] of storage.matchAll(/^(?:update|insert into) storage\.buckets[^;]*;/gm)) await db.exec(statement);
  for (const name of names.filter(name => name >= BASELINE_BEFORE)) {
    try {
      await db.exec(`begin;${await readFile(new URL(name, directory), 'utf8')};commit;`);
    } catch (error) {
      throw new Error(`Migration ${name} does not apply to the released schema: ${error.message}`, { cause: error });
    }
  }
  return db;
}
