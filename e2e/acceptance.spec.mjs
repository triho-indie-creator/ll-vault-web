// Browser acceptance tests [AC15] [AC19] [AC26] [AC30] and the screenshots the
// visual review needs (.llstudio-ui/<screen>--<state>--<desktop|mobile>.png).
// "default" = the committed data served by scripts/serve.mjs; "empty" = a build
// where no app is listed yet / an app with nothing to declare; "error" = what a
// visitor sees after mistyping that page's address (the 404 page), and for the
// build output, a failed build.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  repoRoot, site, stickerPost, pocketTide, pocketTideCollected, buildProject, emptyStudio,
  collectedStudio, terminalPage,
} from './fixtures/studio.mjs';

const size = (testInfo) => (testInfo.project.name.startsWith('mobile') ? 'mobile' : 'desktop');
// scale 'css': one image pixel per CSS pixel, so a long mobile page stays a
// reviewable image (390 px wide, a few thousand tall) instead of 1170 × 11000+.
const shot = (page, testInfo, screen, state) => page.screenshot({
  path: `.llstudio-ui/${screen}--${state}--${size(testInfo)}.png`, fullPage: true, scale: 'css',
});

async function noHorizontalScroll(page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

const published = readFileSync(path.join(repoRoot, 'published-urls.txt'), 'utf8')
  .split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.replace(/\/+$/, ''));

// ---------- acceptance ----------

test('[AC15] at 390px the Sticker Post privacy page shows its heading and Last updated date without horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto('/stickerpost/privacy');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();
  const updated = page.getByText(/^Last updated/);
  await expect(updated).toBeVisible();
  await expect(updated.locator(`time[datetime="${stickerPost.lastUpdated}"]`)).toBeVisible();
  expect(await page.evaluate(() => window.innerWidth)).toBe(390);
  await noHorizontalScroll(page);
});

test('[AC19] the Sticker Post support page shows the support mailto link and a link back to the privacy page', async ({ page }) => {
  const response = await page.goto('/stickerpost/support/');
  expect(response.status()).toBe(200);
  const mail = page.locator(`a[href^="mailto:${site.supportEmail}"]`).first();
  await expect(mail).toBeVisible();
  await expect(mail).toContainText(site.supportEmail);
  const back = page.locator('main a[href="/stickerpost/privacy/"]').first();
  await expect(back).toBeVisible();
  await back.click();
  await expect(page).toHaveURL(/\/stickerpost\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();
});

test('[AC26] clicking Sticker Post privacy on the home page opens its privacy page; an unknown path shows the 404 page', async ({ page }) => {
  await page.goto('/');
  // Until Sticker Post is released (listed=false) the home page does not link to it;
  // the URL given to Apple still opens directly.
  if (stickerPost.listed) await page.getByRole('link', { name: /Privacy policy for Sticker Post/ }).click();
  else {
    await expect(page.getByRole('link', { name: /for Sticker Post/ })).toHaveCount(0);
    await page.goto('/stickerpost/privacy/');
  }
  await expect(page).toHaveURL(/\/stickerpost\/privacy\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();

  const missing = await page.goto('/stickerpost/privacy-policy-old');
  expect(missing.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
});

test('[AC30] every published URL answers 200 with and without a trailing slash', async ({ request, page }) => {
  expect(published).toEqual(expect.arrayContaining(['/stickerpost/privacy', '/stickerpost/support']));
  for (const url of published) {
    const bare = await request.get(url);
    expect(bare.status(), url).toBe(200);
    const slash = await request.get(`${url}/`);
    expect(slash.status(), `${url}/`).toBe(200);
    const noRedirect = await request.get(url, { maxRedirects: 0 });
    expect([200, 301, 308], url).toContain(noRedirect.status());
    const opened = await page.goto(url);
    expect(opened.status(), url).toBe(200);
  }
});

// ---------- screenshots: default (committed data, served) ----------

for (const [screen, url, heading] of [
  ['home', '/', site.siteName],
  ['site-privacy', '/privacy/', 'Website Privacy Policy'],
  ['app-privacy', '/stickerpost/privacy/', 'Sticker Post Privacy Policy'],
  ['app-support', '/stickerpost/support/', 'Sticker Post Support'],
]) {
  test(`screenshot ${screen} default`, async ({ page }, testInfo) => {
    const r = await page.goto(url);
    expect(r.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await noHorizontalScroll(page);
    await shot(page, testInfo, screen, 'default');
  });
}

// ---------- screenshots: error (a mistyped address shows the 404 page) ----------

for (const [screen, url] of [
  ['home', '/index.htm'],
  ['site-privacy', '/privacy-policy'],
  ['app-privacy', '/stickerpost/privcy'],
  ['app-support', '/stickerpost/suport'],
  ['not-found', '/stickerpost/privacy/2025-archive/old-version'],
]) {
  test(`screenshot ${screen} error`, async ({ page }, testInfo) => {
    const r = await page.goto(url);
    expect(r.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await noHorizontalScroll(page);
    await shot(page, testInfo, screen, 'error');
  });
}

test('screenshot not-found default', async ({ page }, testInfo) => {
  const r = await page.goto('/sticker-post');
  expect(r.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Privacy policy for Sticker Post/ })).toHaveCount(stickerPost.listed ? 1 : 0);
  await shot(page, testInfo, 'not-found', 'default');
});

// ---------- screenshots: empty (fixture builds, rendered as written) ----------

test('screenshot empty states of home, site privacy, not found and app support', async ({ page }, testInfo) => {
  const b = emptyStudio();
  try {
    expect(b.status, b.stderr).toBe(0);
    const cases = [
      ['home', 'index.html', /No apps are listed yet/],
      ['site-privacy', 'privacy/index.html', /No apps are listed yet/],
      ['not-found', '404.html', /There is no page at this address/],
    ];
    for (const [screen, rel, text] of cases) {
      await page.setContent(b.read(rel));
      await expect(page.getByText(text).first()).toBeVisible();
      await noHorizontalScroll(page);
      await shot(page, testInfo, screen, 'empty');
    }
    // A Data Not Collected app keeps the on-device sentence (its screenshot is the
    // default state; the app-support empty state is the Data Collected app below).
    await page.setContent(b.read('pocket-tide/support/index.html'));
    await expect(page.getByText(/keeps all of its data on your device/).first()).toBeVisible();
  } finally {
    b.cleanup();
  }
});

test('screenshot app-support empty: a Data Collected app points to its privacy policy', async ({ page }, testInfo) => {
  const b = collectedStudio();
  try {
    expect(b.status, b.stderr).toBe(0);
    await page.setContent(b.read('pocket-tide/support/index.html'));
    const name = pocketTideCollected.name;
    await expect(page.getByRole('heading', { level: 1, name: `${name} Support` })).toBeVisible();
    await expect(page.getByText(`The data ${name} collects is listed in the ${name} privacy policy. You can ask us to delete it at any time.`)).toBeVisible();
    await expect(page.getByRole('link', { name: `${name} privacy policy`, exact: true })).toHaveAttribute('href', '/pocket-tide/privacy/');
    await expect(page.getByText(/keeps all of its data on your device/)).toHaveCount(0);
    await noHorizontalScroll(page);
    await shot(page, testInfo, 'app-support', 'empty');
  } finally {
    b.cleanup();
  }
});

test('screenshot app-privacy empty: no data and no outside services', async ({ page }, testInfo) => {
  const b = emptyStudio();
  try {
    await page.setContent(b.read('pocket-tide/privacy/index.html'));
    await expect(page.getByRole('heading', { level: 1, name: `${pocketTide.name} Privacy Policy` })).toBeVisible();
    await expect(page.getByText(/uses no outside services/)).toBeVisible();
    await noHorizontalScroll(page);
    await shot(page, testInfo, 'app-privacy', 'empty');
  } finally {
    b.cleanup();
  }
});

// ---------- screenshots: build output ----------

test('screenshot build-output default, empty and error', async ({ page }, testInfo) => {
  // Default = the committed data exactly as the owner builds it (Sticker Post only).
  const ok = buildProject({
    apps: { stickerpost: stickerPost },
    published: readFileSync(path.join(repoRoot, 'published-urls.txt'), 'utf8'),
  });
  const empty = emptyStudio();
  const bad = buildProject({
    apps: {
      stickerpost: { ...stickerPost, dataCollected: [{ category: 'Crash Data', purpose: 'App functionality', linkedToIdentity: false, usedForTracking: false }] },
      'pocket-tide': { ...pocketTide, lastUpdated: '21/11/2026' },
    },
    published: '/stickerpost/privacy\n/stickerpost/support\n',
  });
  try {
    expect(ok.status, ok.stderr).toBe(0);
    expect(ok.stdout).toContain(': 5 pages, sitemap.xml, robots.txt, _headers.');
    expect(ok.stdout).toContain('Published URLs: 2 of 2 generated.');
    // An unlisted (unreleased) app is reported with a note; a listed one is not.
    if (stickerPost.listed) expect(ok.stdout).not.toContain('Note:');
    else expect(ok.stdout).toContain('Note: apps/stickerpost.json has listed=false');
    expect(empty.status, empty.stderr).toBe(0);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('apps/stickerpost.json');
    expect(bad.stderr).toContain('apps/pocket-tide.json: lastUpdated');
    for (const [state, r, failed] of [['default', ok, false], ['empty', empty, false], ['error', bad, true]]) {
      await page.setContent(terminalPage(`Build output: ${state}`, 'npm run build', failed ? r.stderr : r.stdout, failed));
      await expect(page.getByText('npm run build')).toBeVisible();
      await shot(page, testInfo, 'build-output', state);
    }
  } finally {
    ok.cleanup(); empty.cleanup(); bad.cleanup();
  }
});
