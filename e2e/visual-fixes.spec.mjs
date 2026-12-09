// Browser checks for the visual review fixes: tagbar in the header, the puzzled Rivet and
// ink pill on 404, the pause switch knob moving right, and rail jumps landing the heading
// near the top of the screen.
import { test, expect } from '@playwright/test';

test('header shows "Games · Apps · Web" on home, site privacy and 404', async ({ page }) => {
  for (const url of ['/', '/privacy/', '/no-such-page']) {
    await page.goto(url);
    await expect(page.locator('header.site .tagbar')).toHaveText('Games · Apps · Web');
    await expect(page.locator('header.site .tagbar')).toBeVisible();
  }
  await page.goto('/stickerpost/privacy/');
  await expect(page.locator('header.site .tagbar')).toHaveCount(0);
});

test('404 shows the decorative puzzled Rivet above the h1 and an ink pill home link', async ({ page }) => {
  const r = await page.goto('/stickerpost/privcy');
  expect(r.status()).toBe(404);
  const art = page.locator('main .lost-art svg');
  await expect(art).toBeVisible();
  await expect(art).toHaveAttribute('aria-hidden', 'true');
  const box = await art.boundingBox();
  expect(box.width).toBeGreaterThan(100);
  const h1 = await page.getByRole('heading', { level: 1, name: 'Page not found' }).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(h1.y);
  const colours = await page.getByRole('link', { name: 'Go to the home page' }).evaluate((el) => {
    const s = getComputedStyle(el);
    const text = getComputedStyle(document.body).color;
    return { bg: s.backgroundColor, text, radius: parseFloat(s.borderTopLeftRadius), height: el.getBoundingClientRect().height };
  });
  expect(colours.bg).toBe(colours.text);
  expect(colours.radius).toBeGreaterThan(20);
  expect(colours.height).toBeGreaterThanOrEqual(44);
});

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('checking Pause animation moves the knob right and warms the label at once', async ({ page }) => {
    await page.goto('/');
    const knob = () => page.evaluate(() => {
      const sw = document.querySelector('.pause-label .sw');
      const after = getComputedStyle(sw, '::after');
      return { transform: after.transform, label: getComputedStyle(sw.parentElement).backgroundColor };
    });
    const before = await knob();
    await page.locator('label[for="motion-pause"]').click();
    await expect(page.locator('#motion-pause')).toBeChecked();
    const now = await knob();
    expect(now.transform).toBe('matrix(1, 0, 0, 1, 16, 0)');
    expect(now.label).not.toBe(before.label);
    expect(now.label).toBe('rgb(255, 246, 222)');
    await page.locator('label[for="motion-pause"]').click();
    expect((await knob()).transform).toBe(before.transform);
  });

  test('a rail link lands its section heading about 24px below the top', async ({ page }) => {
    await page.goto('/stickerpost/privacy/');
    await page.locator('aside.toc').getByRole('link', { name: 'Withdraw consent or request deletion' }).click();
    await expect(page).toHaveURL(/#your-choices$/);
    const top = await page.locator('#h-choices').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(16);
    expect(top).toBeLessThanOrEqual(40);
  });
});
