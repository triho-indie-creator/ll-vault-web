// Home → Sticker Post privacy click-through and the 404 page (AC26).
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const stickerPost = JSON.parse(readFileSync(new URL('../apps/stickerpost.json', import.meta.url), 'utf8'));

test('(AC26) home page Privacy policy link lands on the Sticker Post privacy page', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'LLVault Studio' })).toBeVisible();

  // Until Sticker Post is released (listed=false) the home page does not link to it;
  // the URL given to Apple still works when opened directly.
  if (stickerPost.listed) await page.getByRole('link', { name: 'Privacy policy for Sticker Post' }).click();
  else {
    await expect(page.getByRole('link', { name: /for Sticker Post/ })).toHaveCount(0);
    await page.goto('/stickerpost/privacy/');
  }
  await expect(page).toHaveURL(/\/stickerpost\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();
  await expect(page).toHaveTitle(/Sticker Post/);
});

test('(AC26) an unknown path shows the 404 page with status 404', async ({ page }) => {
  const response = await page.goto('/stickerpost/privcy');
  expect(response.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  // No meta refresh: the URL stays where the visitor typed it.
  await expect(page).toHaveURL(/\/stickerpost\/privcy$/);
});

test('(AC26) 404 page links back home from a nested unknown path', async ({ page }) => {
  await page.goto('/no/such/page/');
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'LLVault Studio' })).toBeVisible();
});

test('server sends the site/_headers security headers', async ({ request }) => {
  const res = await request.get('/stickerpost/privacy/');
  const h = res.headers();
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['content-security-policy']).toContain("default-src 'none'");
});
