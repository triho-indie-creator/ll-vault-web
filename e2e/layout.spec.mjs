// Layout in a real browser: on short pages (home, 404) the footer sits at the
// bottom of the window, and the main column keeps its full width on long pages.
import { test, expect } from '@playwright/test';

for (const [name, url, status] of [['home', '/', 200], ['not found', '/stickerpost/privcy', 404]]) {
  test(`${name}: the footer ends at the bottom of the window`, async ({ page }) => {
    const r = await page.goto(url);
    expect(r.status()).toBe(status);
    const { footBottom, innerHeight, scrollHeight } = await page.evaluate(() => ({
      footBottom: document.querySelector('footer.foot').getBoundingClientRect().bottom,
      innerHeight: window.innerHeight,
      scrollHeight: document.documentElement.scrollHeight,
    }));
    if (scrollHeight <= innerHeight) expect(Math.round(footBottom)).toBe(innerHeight);
    else expect(Math.round(footBottom)).toBeGreaterThanOrEqual(innerHeight);
  });
}

test('the privacy page main column keeps its full width (no shrink-to-fit)', async ({ page }) => {
  await page.goto('/stickerpost/privacy/');
  const { mainWidth, vw } = await page.evaluate(() => ({
    mainWidth: document.querySelector('main').getBoundingClientRect().width,
    vw: document.documentElement.clientWidth,
  }));
  // max-width 72rem (1152px) or the whole window, whichever is smaller.
  expect(Math.round(mainWidth)).toBe(Math.min(vw, 1152));
});
