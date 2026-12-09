// Screenshots of every screen in every state for the visual review of the Sunny Works
// redesign, saved as .llstudio-ui/<screen>--<state>--<desktop|mobile>.png (AC6, AC17).
// default = the committed data served by scripts/serve.mjs; empty = a fixture build where
// no app is listed yet / an app with nothing to declare; error = what a visitor sees after
// mistyping that page's address (the 404 page); success = the page after the visitor's
// action worked (pause checked, rail link followed, arrival from a link, recovery link).
import { test, expect } from '@playwright/test';
import { site, pocketTide, pocketTideCollected, emptyStudio, collectedStudio } from './fixtures/studio.mjs';

const size = (testInfo) => (testInfo.project.name.startsWith('mobile') ? 'mobile' : 'desktop');
const shot = (page, testInfo, screen, state, fullPage = true) => page.screenshot({
  path: `.llstudio-ui/${screen}--${state}--${size(testInfo)}.png`, fullPage, scale: 'css',
});

/** Light page, no sideways scroll: the AC6 basics every screenshot must also meet. */
async function looksRight(page) {
  const { scrollWidth, clientWidth, bg } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bg: getComputedStyle(document.body).backgroundColor,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  const [r, g, b] = bg.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  expect(0.2126 * r + 0.7152 * g + 0.0722 * b).toBeGreaterThanOrEqual(0.85);
}

const HOME = 'home';
const APP_PRIVACY = 'app-privacy-slug-privacy';
const APP_SUPPORT = 'app-support-slug-support';
const SITE_PRIVACY = 'site-privacy-privacy';
const NOT_FOUND = 'not-found-404-html';

// ---------- default: the committed data, served ----------

for (const [screen, url, heading] of [
  [HOME, '/', site.siteName],
  [SITE_PRIVACY, '/privacy/', 'Website Privacy Policy'],
  [APP_PRIVACY, '/stickerpost/privacy/', 'Sticker Post Privacy Policy'],
  [APP_SUPPORT, '/stickerpost/support/', 'Sticker Post Support'],
]) {
  test(`[AC6] screen ${screen} default renders the committed data`, async ({ page }, testInfo) => {
    const r = await page.goto(url);
    expect(r.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await looksRight(page);
    await shot(page, testInfo, screen, 'default');
  });
}

test('[AC6] screen not-found default lists the apps and a way home', async ({ page }, testInfo) => {
  const r = await page.goto('/sticker-post');
  expect(r.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Privacy policy for Sticker Post' })).toBeVisible();
  await looksRight(page);
  await shot(page, testInfo, NOT_FOUND, 'default');
});

// ---------- error: a mistyped address shows the 404 page ----------

for (const [screen, url] of [
  [HOME, '/index.htm'],
  [SITE_PRIVACY, '/privacy-policy'],
  [APP_PRIVACY, '/stickerpost/privcy'],
  [APP_SUPPORT, '/stickerpost/suport'],
  [NOT_FOUND, '/stickerpost/privacy/2025-archive/old-version'],
]) {
  test(`[AC6] screen ${screen} error shows the 404 page for ${url}`, async ({ page }, testInfo) => {
    const r = await page.goto(url);
    expect(r.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
    await looksRight(page);
    await shot(page, testInfo, screen, 'error');
  });
}

// ---------- empty: fixture builds rendered as written ----------

test('[AC6] screens home, site privacy and not-found empty: no app is listed yet', async ({ page }, testInfo) => {
  const b = emptyStudio();
  try {
    expect(b.status, b.stderr).toBe(0);
    for (const [screen, rel, text] of [
      [HOME, 'index.html', /No apps are listed yet/],
      [SITE_PRIVACY, 'privacy/index.html', /No apps are listed yet/],
      [NOT_FOUND, '404.html', /There is no page at this address/],
    ]) {
      await page.setContent(b.read(rel));
      await expect(page.getByText(text).first()).toBeVisible();
      await expect(page.getByRole('link', { name: /for Sticker Post/ })).toHaveCount(0);
      await looksRight(page);
      await shot(page, testInfo, screen, 'empty');
    }
    // The home story still shows without apps.
    await page.setContent(b.read('index.html'));
    expect(await page.locator('main section.story').count()).toBeGreaterThanOrEqual(3);
  } finally {
    b.cleanup();
  }
});

test('[AC6] screen app-privacy empty: an app with no data and no outside services', async ({ page }, testInfo) => {
  const b = emptyStudio();
  try {
    expect(b.status, b.stderr).toBe(0);
    await page.setContent(b.read('pocket-tide/privacy/index.html'));
    await expect(page.getByRole('heading', { level: 1, name: `${pocketTide.name} Privacy Policy` })).toBeVisible();
    await expect(page.getByText(/uses no outside services/)).toBeVisible();
    await looksRight(page);
    await shot(page, testInfo, APP_PRIVACY, 'empty');
  } finally {
    b.cleanup();
  }
});

test('[AC6] screen app-support empty: a Data Collected app points to its privacy policy', async ({ page }, testInfo) => {
  const b = collectedStudio();
  try {
    expect(b.status, b.stderr).toBe(0);
    await page.setContent(b.read('pocket-tide/support/index.html'));
    const name = pocketTideCollected.name;
    await expect(page.getByRole('heading', { level: 1, name: `${name} Support` })).toBeVisible();
    await expect(page.getByText(/keeps all of its data on your device/)).toHaveCount(0);
    await looksRight(page);
    await shot(page, testInfo, APP_SUPPORT, 'empty');
  } finally {
    b.cleanup();
  }
});

// ---------- success: the visitor's action worked ----------

test.describe('success states', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('[AC14] screen home success: Pause animation is checked and every animation is paused', async ({ page }, testInfo) => {
    await page.goto('/');
    const label = page.locator('label[for="motion-pause"]');
    await label.click();
    await expect(page.locator('#motion-pause')).toBeChecked();
    const states = await page.evaluate(() => [...document.querySelectorAll('*')]
      .map((el) => getComputedStyle(el))
      .filter((s) => s.animationName.split(',').some((n) => n.trim() !== 'none'))
      .map((s) => s.animationPlayState));
    expect(states.length).toBeGreaterThan(0);
    expect(states.filter((s) => s.split(',').some((p) => p.trim() !== 'paused'))).toEqual([]);
    await looksRight(page);
    await shot(page, testInfo, HOME, 'success', false);
  });
});

test('[AC5] screen app-privacy success: following a rail link brings its section into view', async ({ page }, testInfo) => {
  await page.goto('/stickerpost/privacy/');
  const toc = page.locator('aside.toc');
  await toc.getByRole('link', { name: 'Withdraw consent or request deletion' }).click();
  await expect(page).toHaveURL(/#your-choices$/);
  await expect(page.locator('#your-choices')).toBeInViewport();
  await looksRight(page);
  await shot(page, testInfo, APP_PRIVACY, 'success', false);
});

test('[AC6] screen app-support success: the deletion request section opened from its address', async ({ page }, testInfo) => {
  const r = await page.goto('/stickerpost/support/#request');
  expect(r.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 2, name: 'Request deletion or withdraw consent' })).toBeInViewport();
  await expect(page.locator(`a[href^="mailto:${site.supportEmail}"]`).first()).toBeAttached();
  await looksRight(page);
  await shot(page, testInfo, APP_SUPPORT, 'success', false);
});

test('[AC6] screen site-privacy success: reached from the home page footer link', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.locator('footer.foot').getByRole('link', { name: 'Site privacy' }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Website Privacy Policy' })).toBeVisible();
  await looksRight(page);
  await shot(page, testInfo, SITE_PRIVACY, 'success');
});

test('[AC6] screen not-found success: the keyboard reaches the recovery link with a visible focus ring', async ({ page }, testInfo) => {
  const r = await page.goto('/stickerpost/privcy');
  expect(r.status()).toBe(404);
  const home = page.getByRole('link', { name: 'Go to the home page' });
  let reached = false;
  for (let i = 0; i < 20 && !reached; i += 1) {
    await page.keyboard.press('Tab');
    reached = await home.evaluate((el) => el === document.activeElement);
  }
  expect(reached).toBe(true);
  const ring = await home.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), visible: el.matches(':focus-visible') };
  });
  expect(ring.visible).toBe(true);
  expect(ring.style).not.toBe('none');
  expect(ring.width).toBeGreaterThanOrEqual(2);
  await looksRight(page);
  await shot(page, testInfo, NOT_FOUND, 'success', false);
});
