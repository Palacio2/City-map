import { copyFile, readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { ROUTES } from '../shared/routes.ts';
import { DISTRICTS, MFA_CODE, PASSWORD, serve, session, USER } from './server.mjs';

test('a guest filters districts, meets the limit and opens a district by link', async ({ page }) => {
  await serve(page);
  await page.goto('/map/Poland/Warszawa');
  await expect(page.getByText('Mokotów')).toBeVisible();
  await page.getByRole('button', { name: 'Медицина' }).click();
  const switches = page.getByRole('switch');
  await switches.nth(0).click();
  await switches.nth(1).click();
  await expect(page.getByText('Wola')).toBeHidden();
  await switches.nth(2).click();
  await expect(page.getByRole('status').filter({ hasText: 'Доступно фільтрів: 2' })).toBeVisible();

  await page.getByText('Mokotów').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL(/district=Mokot/);
  await page.reload();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/medicine\.hospitals_count=true/);
});

test('a person signs in, gets back to the page they wanted and saves a PDF', async ({ page }) => {
  const { unknown, requests } = await serve(page);
  await page.goto('/profile');
  await expect(page).toHaveURL(/login/);
  await page.locator('input[type=email]').fill(USER.email);
  await page.locator('input[type=password]').fill('wrong');
  await page.locator('form button[type=submit]').click();
  await expect(page.getByText('Невірний email або пароль')).toBeVisible();
  await page.locator('input[type=password]').fill(PASSWORD);
  await page.locator('form button[type=submit]').click();
  await expect(page).toHaveURL(/\/profile$/);

  await page.goto('/favorites');
  await page.getByText('Mokotów').first().click();
  const photos = () => requests.filter(({ path }) => path.endsWith('/get-district-photo')).length;
  await expect(page.getByRole('dialog')).toBeVisible();
  const before = photos();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Завантажити PDF' }).click();
  const file = await (await download).path();
  const pdf = await readFile(file, 'latin1');
  expect(pdf).toMatch(/^%PDF-/);
  expect(pdf).toContain('/Subtype /Image');
  expect(photos()).toBeGreaterThan(before);

  await page.getByRole('button', { name: 'PDF з вашим логотипом' }).click();
  await page.getByLabel('Назва компанії').fill('NextHome Nieruchomości');
  await page.getByLabel('Телефон').fill('+48 600 700 800');
  await page.getByLabel('Веб-сайт').fill('nexthome.pl');
  await page.getByLabel(/Коментарі до звіту/).fill('Тихий район біля парку, до метро 7 хвилин пішки.');
  await page.getByLabel('Логотип агенції').setInputFiles('public/preview.jpg');
  const branded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Згенерувати звіт' }).click();
  const brandedFile = await (await branded).path();
  expect(await readFile(brandedFile, 'latin1')).toMatch(/^%PDF-/);
  if (process.env.E2E_SAVE_PDF) await copyFile(brandedFile, process.env.E2E_SAVE_PDF);
  expect(unknown).toEqual([]);
});

test('a visitor leaves an email for the paid plans', async ({ page }) => {
  const { requests } = await serve(page);
  await page.goto('/subscription');
  await page.locator('main input[type=email]').first().fill('visitor@example.invalid');
  const consent = page.locator('#early-consent');
  await consent.check();
  await page.locator('main form button[type=submit]').first().click();
  await expect.poll(() => requests.find(({ path }) => path.endsWith('/join-early-access'))?.body.email).toBe('visitor@example.invalid');
});

test('an administrator passes the second step and sees the dashboard', async ({ page }) => {
  const { unknown } = await serve(page, { user: { ...USER, app_metadata: { role: 'super_admin' } } });
  await page.goto('/admin');
  await page.locator('#admin-email').fill(USER.email);
  await page.locator('#admin-password').fill(PASSWORD);
  await page.locator('form button[type=submit]').click();
  const code = page.locator('input[autocomplete=one-time-code]');
  await code.fill('000000');
  await page.locator('form button[type=submit]').click();
  await expect(page.getByRole('alert')).toContainText('Невірний код');
  await code.fill(MFA_CODE);
  await page.locator('form button[type=submit]').click();
  await expect(page.getByText('Опубліковано').first()).toBeVisible();
  expect(unknown).toEqual([]);
});

test('a data field created in the admin panel appears on the district card in every language', async ({ page }) => {
  const admin = { ...USER, app_metadata: { role: 'super_admin' } };
  await serve(page, { user: admin });
  const fields = [];
  const reply = (route, json) => route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  const onPost = handler => route => route.request().method() === 'OPTIONS' ? route.fallback() : handler(route, route.request().postDataJSON?.() ?? {});
  await page.route('**/functions/v1/admin-fields-manage', onPost((route, { action, payload }) => {
    if (action === 'create_field') fields.push({ id: '1', ...payload });
    return reply(route, { data: action === 'get_groups' ? [{ id: 'culture_leisure', label_key: 'groups.culture_leisure', sort_order: 1 }] : fields });
  }));
  await page.route('**/functions/v1/get-filters-config', onPost(route => reply(route, { culture_leisure: {
    key: 'culture_leisure', labelKey: 'groups.culture_leisure', icon: '', ratingDbKey: 'culture_leisure_rating',
    fields: fields.map(({ field_code, labels }) => ({ key: field_code, dbKey: field_code, type: 'number', icon: null, isPremiumField: false, isRealtorOnly: false, labels })),
  } })));
  await page.route('**/functions/v1/get-districts*', onPost(route => reply(route, {
    districts: [{ ...DISTRICTS[0], filterData: { culture_leisure_rating: 7, museum_test: 12 } }], total: 1, originalTotal: 1 })));
  await page.addInitScript(value => {
    localStorage.setItem('sb-fixture-auth-token', value);
  }, JSON.stringify(session(admin, 'aal2')));

  await page.goto(ROUTES.admin);
  await page.getByRole('button', { name: 'Поля', exact: true }).click();
  await page.getByRole('button', { name: 'Додати поле' }).click();
  const form = page.locator('#fieldForm');
  await form.locator('[name=field_code]').fill('museum_test');
  await form.locator('[name=admin_label]').fill('Музеї');
  for (const [language, name] of [['uk', 'Музеї міста'], ['en', 'City museums'], ['pl', 'Muzea miasta']]) await form.locator(`[name=label_${language}]`).fill(name);
  await form.getByRole('button', { name: 'Оберіть' }).click();
  await page.getByText('Культура та відпочинок').last().click();
  await page.getByRole('button', { name: 'Зберегти' }).click();
  await expect.poll(() => fields.map(field => field.labels)).toEqual([{ uk: 'Музеї міста', en: 'City museums', pl: 'Muzea miasta' }]);

  await page.addInitScript(() => { const next = sessionStorage.getItem('language'); if (next) localStorage.setItem('i18nextLng', next); });
  for (const [language, name] of [['uk', 'Музеї міста'], ['en', 'City museums'], ['pl', 'Muzea miasta']]) {
    await page.evaluate(value => sessionStorage.setItem('language', value), language);
    await page.goto('/map/Poland/Warszawa?district=' + encodeURIComponent('Mokotów'));
    const card = page.getByRole('dialog');
    await expect(card.getByText(name)).toBeVisible();
    await expect(card).not.toContainText('museum_test');
  }
});
