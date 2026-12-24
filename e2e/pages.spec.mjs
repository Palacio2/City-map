import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { serve } from './server.mjs';

const KEYS = Object.keys(JSON.parse(await readFile(new URL('../public/locales/uk.json', import.meta.url), 'utf8')));
const PAGES = ['/', '/map/Poland/Warszawa', '/about', '/contacts', '/faq', '/terms', '/privacy', '/subscription', '/login', '/register', '/forgot-password', '/admin', '/no-such-page'];

for (const path of PAGES) {
  test(`${path} opens without an error and fits the screen`, async ({ page }) => {
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    const { unknown } = await serve(page);
    await page.goto(path);
    await expect(page.locator('h1:visible, h2:visible').first()).toBeVisible();
    const text = await page.locator('body').innerText();
    expect(KEYS.filter(key => text.includes(key)), 'untranslated texts').toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(problems).toEqual([]);
    expect(unknown).toEqual([]);
  });
}
