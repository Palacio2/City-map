import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const migration = await readFile(new URL('../migrations/20261231170000_new_stripe_account.sql', import.meta.url), 'utf8');
const user = '22222222-2222-4222-8222-222222222222';
let db;
before(async () => { db = await fullSchema(); });
after(() => db?.close());

test('records of the old Stripe account leave, the account and its gift stay', async () => {
  await db.exec(`insert into auth.users(id, email) values ('${user}', 'u@x.pl');
    insert into user_subscriptions(user_id, payment_id, plan_name, status) values
      ('${user}', 'SUB_sub_old', 'realtor', 'canceled'), ('${user}', 'SUB_manual_grant_x', 'realtor', 'active'), ('${user}', 'GIFT_MANUAL_${user}', 'realtor', 'active');
    select claim_billing_checkout('${user}', 'realtor', 'price_old');`);
  await db.exec(migration);
  assert.deepEqual((await db.query('select payment_id from user_subscriptions')).rows, [{ payment_id: `GIFT_MANUAL_${user}` }]);
  assert.equal((await db.query('select count(*)::int n from billing_checkout_state')).rows[0].n, 0);
  assert.equal((await db.query('select count(*)::int n from auth.users')).rows[0].n, 1);
});
