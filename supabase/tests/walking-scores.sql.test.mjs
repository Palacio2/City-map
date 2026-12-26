import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';
import { districtPhotoFields } from '../functions/_shared/districtPhoto.ts';
import { stripRestrictedFields } from '../functions/_shared/fieldAccess.ts';

const migration = await readFile(new URL('../migrations/20261226120000_walking_scores_and_photo_credits.sql', import.meta.url), 'utf8');
const DISTRICT = '33333333-3333-4333-8333-333333333333';
const details = { transport: { score: 6.7 }, kids: { score: 5.9 }, health: { score: 8.7 }, shops: { score: 7.1 }, leisure: { score: 8.2 }, green: { score: 8.6 }, quiet: { score: 5.3 }, price: { score: null } };
let db;
const row = async sql => (await db.query(sql)).rows[0];
before(async () => {
  db = await fullSchema();
  await db.exec(migration);
  await db.exec(migration);
  await db.exec(`insert into countries(name) values ('Polska') on conflict do nothing;
    insert into cities(name, country_id) select 'Bydgoszcz', id from countries where name = 'Polska';
    insert into districts(id, name, city_id) select '${DISTRICT}', 'Leśne', id from cities where name = 'Bydgoszcz';
    insert into district_filter_data(district_id, registered_population, bus_stops_count, average_salary) values ('${DISTRICT}', 1000, 50, 9000);`);
});
after(() => db?.close());
const ratings = () => row(`select transport_rating::float t, education_rating::float e, culture_leisure_rating::float c, economics_rating::float p from district_filter_data where district_id = '${DISTRICT}'`);

test('a district without the new scores keeps the old formula', async () => {
  const { t, p } = await ratings();
  assert.equal(t, 10);
  assert.ok(p > 0);
});
test('the new scores replace the ratings and survive other edits; no price means no rating', async () => {
  await db.query(`update district_filter_data set rating_details = $1 where district_id = '${DISTRICT}'`, [JSON.stringify(details)]);
  assert.deepEqual(await ratings(), { t: 6.7, e: 5.9, c: 8.2, p: null });
  await db.exec(`update district_filter_data set bus_stops_count = 900 where district_id = '${DISTRICT}'`);
  assert.equal((await ratings()).t, 6.7);
  await assert.rejects(db.exec(`update district_filter_data set rating_details = '[1]' where district_id = '${DISTRICT}'`), /rating_details_check/);
});
test('a replaced photo loses the credit of the old one, an edited credit stays', async () => {
  const photo = () => row(`select author, license from district_photos where district_id = '${DISTRICT}'`);
  await db.exec(`insert into district_photos(district_id, photo_url, is_main, author, license) values ('${DISTRICT}', 'a', true, 'Jan', 'CC0')`);
  await db.exec(`update district_photos set description = 'x' where district_id = '${DISTRICT}'`);
  assert.deepEqual(await photo(), { author: 'Jan', license: 'CC0' });
  await db.exec(`update district_photos set photo_url = 'b' where district_id = '${DISTRICT}'`);
  assert.deepEqual(await photo(), { author: null, license: null });
  await db.exec(`update district_photos set photo_url = 'c', author = 'Ewa', license = 'CC BY 3.0' where district_id = '${DISTRICT}'`);
  assert.deepEqual(await photo(), { author: 'Ewa', license: 'CC BY 3.0' });
});
test('the site gets a credit only with an author, and only web addresses', () => {
  globalThis.Deno ??= { env: { get: () => 'https://fixture.supabase.co' } };
  const credit = photo => districtPhotoFields({ id: DISTRICT, name: 'D', district_photos: { photo_url: 'x-1.jpg', ...photo } }).photo_credit;
  assert.equal(credit({}), null);
  assert.deepEqual(credit({ author: 'Jan', license: 'CC0', license_url: 'javascript:alert(1)', source_url: 'https://commons.wikimedia.org/x' }),
    { author: 'Jan', license: 'CC0', licenseUrl: null, sourceUrl: 'https://commons.wikimedia.org/x' });
});
test('a price score is not disclosed to a person who may not see the prices', () => {
  const field = (field_code, is_premium) => ({ field_code, is_premium, is_active: true, is_realtor_only: false });
  const fields = [field('average_rent_price', true), field('average_sale_price_sqm', true)];
  const seen = isPremium => {
    const data = { average_rent_price: 1650, rating_details: { ...details, unknown: { score: 1 } } };
    stripRestrictedFields(data, fields, { isFree: !isPremium, isPremium, isRealtor: false });
    return [Object.keys(data.rating_details).sort(), data.average_rent_price];
  };
  const open = ['green', 'health', 'kids', 'leisure', 'quiet', 'shops', 'transport'];
  assert.deepEqual(seen(false), [open, undefined]);
  assert.deepEqual(seen(true), [[...open, 'price'].sort(), 1650]);
  assert.equal(details.price.score, null, 'the source is not changed');
});
