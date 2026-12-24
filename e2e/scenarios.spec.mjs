import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { MFA_CODE, PASSWORD, serve, USER } from './server.mjs';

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
  expect(unknown).toEqual([]);
});

test('a visitor leaves an email for the paid plans', async ({ page }) => {
  const { requests } = await serve(page);
  await page.goto('/subscription');
  await page.locator('main input[type=email]').first().fill('visitor@example.invalid');
  const consent = page.locator('main input[type=checkbox]');
  if (await consent.count()) await consent.first().check();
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
