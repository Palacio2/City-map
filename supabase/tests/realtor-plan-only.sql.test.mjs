import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const migration = await readFile(new URL('../migrations/20261231100000_realtor_plan_only.sql', import.meta.url), 'utf8');
const admin = '11111111-1111-4111-8111-111111111111', user = '22222222-2222-4222-8222-222222222222';
let db;
before(async () => {
  db = await fullSchema();
  await db.exec(`insert into auth.users(id, email) values ('${admin}', 'a@x.pl'), ('${user}', 'u@x.pl');
    insert into admin_profiles(user_id, role) values ('${admin}', 'super_admin') on conflict (user_id) do update set role = 'super_admin';`);
});
after(() => db?.close());
const gift = plan => db.query('select manage_manual_gift(gen_random_uuid(), $1, $2, $3, $4, 30)', [admin, user, 'grant_subscription', plan]);

test('removed plans leave with their rows, the realtor ones and the accounts stay', async () => {
  await db.exec(`alter table user_subscriptions drop constraint user_subscriptions_plan_name_check;
    insert into user_subscriptions(user_id, payment_id, plan_name, status) values
      ('${user}', 'SUB_a', 'premium', 'active'), ('${user}', 'SUB_b', 'weekly', 'active'), ('${user}', 'SUB_c', 'realtor', 'active');`);
  await db.exec(migration);
  await db.exec(migration);
  assert.deepEqual((await db.query('select payment_id from user_subscriptions')).rows, [{ payment_id: 'SUB_c' }]);
  assert.equal((await db.query('select count(*)::int n from auth.users')).rows[0].n, 2);
});
test('only the realtor plan can be gifted, bought or recorded', async () => {
  for (const plan of ['weekly', 'premium', 'free']) {
    await assert.rejects(gift(plan), /Invalid gift plan/);
    await assert.rejects(db.query("select claim_billing_checkout($1, $2, 'price_a')", [user, plan]), /Invalid plan/);
    await assert.rejects(db.query("insert into user_subscriptions(user_id, payment_id, plan_name, status) values ($1, 'SUB_x', $2, 'active')", [user, plan]), /plan_name_check/);
  }
  await gift('realtor');
  await db.query("select claim_billing_checkout($1, 'realtor', 'price_a')", [user]);
});
test('replaced functions stay closed to the browser', async () => {
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`);
    try { await assert.rejects(gift('realtor'), /permission denied/); } finally { await db.exec('reset role'); }
  }
});
