import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { fixtures } from './fixtures.mjs';

const base = process.env.REVIEW_URL || 'http://localhost:3000/drafts/build-demo';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const results = [];
await mkdir('docs/review/build', { recursive: true });
try {
  await [375, 768, 1280].reduce(async (previous, width) => {
    await previous;
    const context = await browser.newContext({
      viewport: { width, height: width === 375 ? 812 : 900 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    if (process.env.REVIEW_REAL_DATA !== '1') {
      await page.route('**/data/*.json?*', async (route) => {
        const url = new URL(route.request().url());
        const name = url.pathname.split('/').pop().replace('.json', '');
        const data = fixtures[name];
        if (!data) { await route.continue(); return; }
        const offset = Number(url.searchParams.get('offset')) || 0;
        const limit = Number(url.searchParams.get('limit')) || 500;
        await route.fulfill({
          json: {
            total: data.length, offset, limit, data: data.slice(offset, offset + limit),
          },
        });
      });
    }
    await page.goto(base);
    await page.locator('.source-list ol').waitFor();
    await page.locator('.field-bg').waitFor();
    await page.evaluate(() => window.scrollTo(0, 0));
    const colors = await page.locator('.field-bg').evaluate((canvas) => {
      const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      const unique = new Set();
      const stride = Math.max(4, Math.floor(data.length / 16000) * 4);
      for (let offset = 0; offset < data.length; offset += stride) {
        unique.add(`${data[offset]},${data[offset + 1]},${data[offset + 2]}`);
      }
      return unique.size;
    });
    assert.ok(colors > 10, 'Field canvas must be nonblank');
    await page.screenshot({ path: `docs/review/build/hero-${width}.png` });
    const processBlock = page.locator('.process-steps');
    await processBlock.scrollIntoViewIfNeeded();
    await processBlock.getByRole('tab').first().focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await processBlock.getByRole('tab').nth(1).getAttribute('aria-selected'), 'true');
    await page.screenshot({ path: `docs/review/build/process-${width}.png` });
    const history = page.locator('.timeline');
    await history.scrollIntoViewIfNeeded();
    await history.locator('select').waitFor();
    await history.locator('select').selectOption('alternative');
    assert.ok(await history.locator('li').count());
    await page.screenshot({ path: `docs/review/build/timeline-${width}.png` });
    const map = page.locator('.tequila-map');
    await map.scrollIntoViewIfNeeded();
    await map.locator('.tequila-map-list li').first().waitFor();
    await map.locator('.leaflet-marker-icon, svg [role="button"]').first().waitFor();
    await map.locator('img.leaflet-tile-loaded, svg[role="group"]').first().waitFor();
    await map.locator('.tequila-map-canvas').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `docs/review/build/map-${width}.png` });
    await map.locator('input[type="checkbox"]').uncheck();
    assert.equal(await map.locator('svg [role="button"]').count(), await map.locator('.tequila-map-list li').count());
    const search = page.locator('.site-search input');
    await search.fill('1068');
    await search.press('ArrowDown');
    assert.ok(await search.getAttribute('aria-activedescendant'));
    await search.press('Escape');
    assert.equal(await search.getAttribute('aria-expanded'), 'false');
    const quiz = page.locator('.quiz');
    await quiz.scrollIntoViewIfNeeded();
    await quiz.locator('input').first().check();
    await quiz.locator('.quiz-feedback').waitFor({ state: 'visible' });
    await page.screenshot({ path: `docs/review/build/quiz-${width}.png` });
    const citation = page.locator('.process-steps .cite').first();
    await citation.click();
    await page.locator('.citation-dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.citation-dialog').waitFor({ state: 'detached' });
    await page.addScriptTag({ url: new URL('/node_modules/axe-core/axe.min.js', base).href });
    const violations = await page.evaluate(async () => {
      const audit = await window.axe.run(document.querySelector('main'), {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return audit.violations.map((violation) => ({
        id: violation.id,
        nodes: violation.nodes.map((node) => node.html).slice(0, 3),
      }));
    });
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth > window.innerWidth;
    });
    assert.equal(overflow, false, `Page overflow at ${width}px`);
    assert.deepEqual(violations, [], `Accessibility issues at ${width}px`);
    assert.deepEqual(errors, [], `Browser exceptions at ${width}px`);
    results.push({
      width, canvasColors: colors, violations: violations.length, errors: errors.length,
    });
    await context.close();
  }, Promise.resolve());
} finally { await browser.close(); }
console.log(JSON.stringify(results, null, 2));
