// Sticker Post privacy and support pages served from dist/ (AC15, AC19).
// Uses the real committed data: apps/stickerpost.json and site.json.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const app = JSON.parse(readFileSync(new URL('../apps/stickerpost.json', import.meta.url), 'utf8'));
const site = JSON.parse(readFileSync(new URL('../site.json', import.meta.url), 'utf8'));

async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const el = document.documentElement;
    return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, innerWidth: window.innerWidth };
  });
}

test('(AC15) privacy page shows the heading and Last updated date with no horizontal scroll', async ({ page }) => {
  const response = await page.goto('/stickerpost/privacy/');
  expect(response.status()).toBe(200);

  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();
  const updated = page.locator('.updated');
  await expect(updated).toBeVisible();
  await expect(updated).toContainText('Last updated');
  const time = updated.locator(`time[datetime="${app.lastUpdated}"]`);
  await expect(time).toBeVisible();
  await expect(time).toHaveText(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);

  const { scrollWidth, clientWidth } = await horizontalOverflow(page);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

test('(AC15) at 390px wide the privacy page fits the viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'the 390px check runs in the iPhone-size project');
  await page.goto('/stickerpost/privacy/');
  const { scrollWidth, clientWidth, innerWidth } = await horizontalOverflow(page);
  expect(innerWidth).toBe(390);
  expect(scrollWidth).toBeLessThanOrEqual(390);
  expect(clientWidth).toBeLessThanOrEqual(390);
  // The heading and the date sit in the first screen.
  const box = await page.getByRole('heading', { level: 1 }).boundingBox();
  expect(box.y + box.height).toBeLessThan(844);
  const date = await page.locator('.updated time').boundingBox();
  expect(date.y + date.height).toBeLessThan(844);
});

test('(AC19) support page shows the support mailto link and a link back to the privacy page', async ({ page }) => {
  const response = await page.goto('/stickerpost/support/');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Support' })).toBeVisible();

  const cta = page.getByRole('link', { name: `Email ${site.supportEmail}` });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute('href', new RegExp(`^mailto:${site.supportEmail.replace(/\./g, '\\.')}(\\?|$)`));

  const back = page.getByRole('link', { name: 'Read the Sticker Post privacy policy' });
  await expect(back).toBeVisible();
  await expect(back).toHaveAttribute('href', '/stickerpost/privacy/');
  await back.click();
  await expect(page).toHaveURL(/\/stickerpost\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();
});

test('(AC19) support page has no horizontal scroll', async ({ page }) => {
  await page.goto('/stickerpost/support/');
  const { scrollWidth, clientWidth } = await horizontalOverflow(page);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});
