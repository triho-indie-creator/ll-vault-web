// The Sunny Works redesign in a real browser, at 390 × 844 and 1280 × 800 (one run per
// Playwright project): light pages, no sideways scroll, 44px targets, visible keyboard
// focus (AC6); the home tour with mascot, stations and apps (AC17); still scenes under
// reduced motion (AC13); the no-JS 'Pause animation' checkbox (AC14).
import { test, expect } from '@playwright/test';

const PAGES = [
  ['home', '/', 200],
  ['site privacy', '/privacy/', 200],
  ['app privacy', '/stickerpost/privacy/', 200],
  ['app support', '/stickerpost/support/', 200],
  ['not found', '/stickerpost/privcy', 404],
];

/** WCAG relative luminance of a computed `rgb(...)` / `rgba(...)` colour. */
function luminance(rgb) {
  const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Every visible link and control with its height. A visually hidden input is measured
 * through its <label for>. Links inside a sentence (their block holds other text) are
 * the WCAG 2.5.8 inline exception and are reported apart.
 */
function measureTargets() {
  const out = [];
  const textOf = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
  for (const el of document.querySelectorAll('a[href], button, input, select, textarea, summary')) {
    let target = el;
    if (el.tagName === 'INPUT' && el.id) {
      const r = el.getBoundingClientRect();
      const label = document.querySelector(`label[for="${el.id}"]`);
      if (label && (r.width <= 1 || r.height <= 1)) target = label;
    }
    const style = getComputedStyle(target);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    if (target.closest('.sr-only')) continue;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    let inline = false;
    if (target.tagName === 'A' && style.display === 'inline') {
      const block = target.parentElement.closest('p, li, dd, td, th, figcaption');
      inline = Boolean(block) && textOf(block) !== textOf(target);
    }
    out.push({ name: `${target.tagName.toLowerCase()} "${textOf(target)}" ${target.getAttribute('href') ?? ''}`.trim(), height: rect.height, inline });
  }
  return out;
}

for (const [name, url, status] of PAGES) {
  test.describe(`(AC6) ${name} ${url}`, () => {
    test.beforeEach(async ({ page }) => {
      const res = await page.goto(url);
      expect(res.status()).toBe(status);
    });

    test('renders on a light background', async ({ page }) => {
      const colours = await page.evaluate(() => ({
        body: getComputedStyle(document.body).backgroundColor,
        main: getComputedStyle(document.querySelector('main')).backgroundColor,
      }));
      expect(luminance(colours.body)).toBeGreaterThanOrEqual(0.85);
      // main is transparent over the body or itself light.
      if (!/rgba\(0, 0, 0, 0\)|transparent/.test(colours.main)) {
        expect(luminance(colours.main)).toBeGreaterThanOrEqual(0.85);
      }
    });

    test('has no horizontal scrolling', async ({ page }) => {
      const { scrollWidth, clientWidth, bodyWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        bodyWidth: document.body.scrollWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
      expect(bodyWidth).toBeLessThanOrEqual(clientWidth);
    });

    test('every link and control is at least 44px tall', async ({ page }) => {
      const targets = await page.evaluate(measureTargets);
      const blocks = targets.filter((t) => !t.inline);
      expect(blocks.length).toBeGreaterThan(0);
      const small = blocks.filter((t) => t.height < 44 - 0.5).map((t) => `${t.name}: ${t.height}px`);
      expect(small).toEqual([]);
    });

    test('keyboard focus is visible on every focusable element', async ({ page }) => {
      const count = await page.evaluate(() =>
        document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]').length);
      expect(count).toBeGreaterThan(0);
      const seen = [];
      for (let i = 0; i < count; i += 1) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          // The pause checkbox is visually hidden; its label carries the ring.
          const shown = el.id === 'motion-pause' ? document.querySelector('label[for="motion-pause"]') : el;
          const s = getComputedStyle(shown);
          return {
            name: `${el.tagName.toLowerCase()} ${el.getAttribute('href') ?? el.id ?? ''}`,
            focusVisible: el.matches(':focus-visible'),
            style: s.outlineStyle,
            width: parseFloat(s.outlineWidth),
            visible: shown.getBoundingClientRect().height > 0,
          };
        });
        if (!info) continue;
        seen.push(info.name);
        expect(info.focusVisible, info.name).toBe(true);
        expect(info.style, info.name).not.toBe('none');
        expect(info.width, info.name).toBeGreaterThanOrEqual(2);
        expect(info.visible, info.name).toBe(true);
      }
      // The skip link is the first stop.
      expect(seen[0]).toBe('a #content');
    });
  });
}

test.describe('home page tour', () => {
  test('(AC17) shows the hero with Rivet, each station scene and the Apps list', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'LLVault Studio' })).toBeVisible();
    await expect(page.locator('.stage svg[role="img"]')).toBeVisible();
    await expect(page.getByRole('img', { name: /Rivet/ })).toBeVisible();

    const stories = page.locator('main section.story');
    const n = await stories.count();
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(5);
    for (let i = 0; i < n; i += 1) {
      const story = stories.nth(i);
      await story.scrollIntoViewIfNeeded();
      await expect(story.getByRole('heading', { level: 2 })).toBeVisible();
      const scene = story.locator('figure.scene svg[role="img"]');
      await expect(scene).toBeVisible();
      const box = await scene.boundingBox();
      expect(box.width).toBeGreaterThan(200);
      expect(box.height).toBeGreaterThan(100);
    }

    const apps = page.locator('#apps');
    await apps.scrollIntoViewIfNeeded();
    await expect(apps.getByRole('heading', { level: 2, name: 'Apps' })).toBeVisible();
    await expect(apps.getByRole('heading', { level: 3, name: 'Sticker Post' })).toBeVisible();
    await expect(apps.getByRole('link', { name: 'Privacy policy for Sticker Post' })).toBeVisible();
    await expect(apps.getByRole('link', { name: 'Support for Sticker Post' })).toBeVisible();
  });

  test('(AC17) clicking Sticker Post\'s Privacy policy lands on /stickerpost/privacy/', async ({ page }) => {
    await page.goto('/');
    await page.locator('#apps').getByRole('link', { name: 'Privacy policy for Sticker Post' }).click();
    await expect(page).toHaveURL(/\/stickerpost\/privacy\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Sticker Post Privacy Policy' })).toBeVisible();
  });
});

/** Every element on the page whose computed animation is not none, with its play states. */
function animated() {
  return [...document.querySelectorAll('*')]
    .map((el) => ({ el, s: getComputedStyle(el) }))
    .filter(({ s }) => s.animationName.split(',').some((n) => n.trim() !== 'none'))
    .map(({ el, s }) => ({ cls: el.getAttribute('class') ?? el.tagName, state: s.animationPlayState }));
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('[AC13] every animation and transition rule in the stylesheet sits inside prefers-reduced-motion: no-preference', async ({ page }) => {
    await page.goto('/');
    const report = await page.evaluate(() => {
      const outside = [];
      let inside = 0;
      const moving = (st) => ['animation', 'animation-name', 'transition', 'transition-property', 'transition-duration']
        .some((p) => { const v = st.getPropertyValue(p).trim(); return v !== '' && v !== 'none' && !/^0s?$/.test(v); });
      const walk = (rules, guarded) => {
        for (const r of rules) {
          if (r instanceof CSSMediaRule) {
            walk(r.cssRules, guarded || /prefers-reduced-motion:\s*no-preference/.test(r.conditionText));
          } else if (r instanceof CSSKeyframesRule) {
            if (guarded) inside += 1; else outside.push(`@keyframes ${r.name}`);
          } else if (r.cssRules && r.cssRules.length && !(r instanceof CSSStyleRule)) {
            walk(r.cssRules, guarded);
          } else if (r instanceof CSSStyleRule) {
            if (moving(r.style)) { if (guarded) inside += 1; else outside.push(r.selectorText); }
            if (r.cssRules && r.cssRules.length) walk(r.cssRules, guarded);
          }
        }
      };
      for (const sheet of document.styleSheets) walk(sheet.cssRules, false);
      return { outside, inside };
    });
    expect(report.outside).toEqual([]);
    expect(report.inside).toBeGreaterThan(5);
  });

  test('[AC13] no animation runs and the scenes show as still pictures', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(animated)).toEqual([]);
    const transitions = await page.evaluate(() => [...document.querySelectorAll('*')]
      .filter((el) => getComputedStyle(el).transitionDuration.split(',').some((d) => parseFloat(d) > 0))
      .map((el) => el.getAttribute('class') ?? el.tagName));
    expect(transitions).toEqual([]);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');

    await expect(page.getByRole('img', { name: /Rivet/ })).toBeVisible();
    const scenes = page.locator('figure.scene svg[role="img"]');
    const n = await scenes.count();
    expect(n).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < n; i += 1) {
      await scenes.nth(i).scrollIntoViewIfNeeded();
      await expect(scenes.nth(i)).toBeVisible();
      const shapes = await scenes.nth(i).locator('rect, path, circle, ellipse').count();
      expect(shapes).toBeGreaterThan(5);
    }
  });
});

test.describe('pause control', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('[AC14] a visible native checkbox sits before the first scene', async ({ page }) => {
    await page.goto('/');
    const box = page.getByRole('checkbox', { name: 'Pause animation' });
    await expect(box).toHaveCount(1);
    await expect(page.locator('label[for="motion-pause"]')).toBeVisible();
    await expect(page.locator('label[for="motion-pause"]')).toHaveText('Pause animation');
    const facts = await page.evaluate(() => {
      const input = document.getElementById('motion-pause');
      const firstScene = document.querySelector('figure.scene');
      return {
        type: input.type,
        inForm: Boolean(input.closest('form')),
        before: Boolean(input.compareDocumentPosition(firstScene) & Node.DOCUMENT_POSITION_FOLLOWING),
        scripts: document.querySelectorAll('script').length,
      };
    });
    expect(facts).toEqual({ type: 'checkbox', inForm: false, before: true, scripts: 0 });
  });

  test('[AC14] Space on the focused checkbox pauses every animation and again resumes it', async ({ page }) => {
    await page.goto('/');
    const before = await page.evaluate(animated);
    expect(before.length).toBeGreaterThan(10);
    expect(before.filter((a) => a.state.split(',').some((s) => s.trim() !== 'running'))).toEqual([]);
    // Both the hero mascot and the story scenes animate.
    expect(await page.evaluate(() => [...document.querySelectorAll('.stage svg *, .story svg *')]
      .some((el) => el.closest('.stage') && getComputedStyle(el).animationName !== 'none'))).toBe(true);

    // Reach the checkbox with the keyboard.
    let reached = false;
    for (let i = 0; i < 40 && !reached; i += 1) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => document.activeElement?.id === 'motion-pause');
    }
    expect(reached).toBe(true);

    await page.keyboard.press('Space');
    await expect(page.locator('#motion-pause')).toBeChecked();
    const paused = await page.evaluate(animated);
    expect(paused.length).toBe(before.length);
    expect(paused.filter((a) => a.state.split(',').some((s) => s.trim() !== 'paused'))).toEqual([]);

    await page.keyboard.press('Space');
    await expect(page.locator('#motion-pause')).not.toBeChecked();
    const resumed = await page.evaluate(animated);
    expect(resumed.filter((a) => a.state.split(',').some((s) => s.trim() !== 'running'))).toEqual([]);
  });

  test('[AC14] clicking the label also toggles the pause', async ({ page }) => {
    await page.goto('/');
    await page.locator('label[for="motion-pause"]').click();
    await expect(page.locator('#motion-pause')).toBeChecked();
    const paused = await page.evaluate(animated);
    expect(paused.length).toBeGreaterThan(0);
    expect(paused.filter((a) => a.state.split(',').some((s) => s.trim() !== 'paused'))).toEqual([]);
    await page.locator('label[for="motion-pause"]').click();
    await expect(page.locator('#motion-pause')).not.toBeChecked();
  });
});
