// Every URL already given to Apple answers 200, with and without a trailing '/' (AC30).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const published = readFileSync(new URL('../published-urls.txt', import.meta.url), 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));

test('published-urls.txt lists the Sticker Post URLs', () => {
  expect(published).toEqual(expect.arrayContaining(['/stickerpost/privacy', '/stickerpost/support']));
});

for (const url of published) {
  const bare = url.replace(/\/+$/, '');

  test(`(AC30) ${bare} returns 200 without a trailing slash (after a 308)`, async ({ request }) => {
    const first = await request.get(bare, { maxRedirects: 0 });
    expect(first.status()).toBe(308);
    expect(first.headers().location).toBe(`${bare}/`);

    const followed = await request.get(bare);
    expect(followed.status()).toBe(200);
    expect(followed.headers()['content-type']).toContain('text/html');
  });

  test(`(AC30) ${bare}/ returns 200 with a trailing slash`, async ({ request }) => {
    const res = await request.get(`${bare}/`, { maxRedirects: 0 });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<html lang="en">');
  });

  test(`(AC30) ${bare} opens in the browser both ways`, async ({ page }) => {
    for (const target of [bare, `${bare}/`]) {
      const response = await page.goto(target);
      expect(response.status()).toBe(200);
      await expect(page).toHaveURL(new RegExp(`${bare}/$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  });
}
