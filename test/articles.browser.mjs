import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';

const base = process.env.ARTICLE_BASE_URL || 'http://localhost:3000';
const paths = [
  '/tequila/making-tequila/from-agave-to-bottle',
  '/tequila/history/origins',
  '/tequila/additive-free/what-are-additives',
];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  await [375, 768, 1100, 1280].reduce(async (previous, width) => {
    await previous;
    await paths.reduce(async (earlier, path) => {
      await earlier;
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(new URL(path, base).href, { waitUntil: 'load' });
      const gate = page.locator('.age-dialog');
      if (await gate.count()) {
        await gate.getByRole('checkbox').check();
        await gate.getByRole('button', { name: 'Enter', exact: true }).click();
      }
      await page.locator('.article-bar').waitFor();
      await page.locator('.field-bg').waitFor();
      assert.equal(await page.locator('main h1').count(), 1);
      assert.ok(await page.locator('main > .article-chapter').count() > 1);
      assert.equal(await page.locator('header .nav-drop').count(), 6);
      assert.equal(await page.locator('header .nav-sections a').count(), 27);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `Overflow ${width} ${path}`);
      if (width < 1100) await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
      await ['The story', 'Craft', 'Additive-free', 'Explore', 'Learn', 'Sources'].reduce(async (prior, label) => {
        await prior;
        const button = page.locator('header').getByRole('button', { name: label, exact: true });
        await button.click();
        const links = await button.locator('..').locator(':scope > ul a').all();
        await Promise.all(links.map(async (link) => assert.equal(await link.isVisible(), true)));
        await button.click();
      }, Promise.resolve());
      if (width < 1100) await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'All pages', exact: true }).click();
      assert.equal(await page.locator('.article-index-groups section').count(), 6);
      assert.equal(await page.locator('.article-index-groups a').count(), 27);
      await page.locator('#article-page-filter').fill('Palenques');
      assert.equal(await page.locator('.article-index-groups a:visible').count(), 1);
      await page.keyboard.press('Escape');
      await page.locator('.article-index').waitFor({ state: 'hidden' });
      await page.locator('.article-chapter-picker').selectOption({ index: 1 });
      await page.locator('main > .article-chapter').first().scrollIntoViewIfNeeded();
      if (path.includes('from-agave')) {
        const steps = page.locator('.process-steps');
        assert.equal(await steps.getByRole('tab').count(), 6);
        await steps.getByRole('tab').first().focus();
        await page.keyboard.press('ArrowRight');
        assert.equal(await steps.getByRole('tab').nth(1).getAttribute('aria-selected'), 'true');
      }
      await page.evaluate(axe.source);
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run({ exclude: [['body > footer']] }, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
        });
        return result.violations.map((item) => ({
          id: item.id,
          nodes: item.nodes.slice(0, 3).map((node) => ({
            target: node.target, summary: node.failureSummary,
          })),
        }));
      });
      console.log(JSON.stringify({
        width, path, chapters: await page.locator('main > .article-chapter').count(), errors, violations,
      }));
      await page.screenshot({ path: `/tmp/tequila-article-${path.split('/').pop()}-${width}.png` });
      assert.deepEqual(errors, []);
      assert.deepEqual(violations, []);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (path.includes('from-agave')) await page.screenshot({ path: `/tmp/tequila-article-hero-${width}.png` });
      await page.close();
    }, Promise.resolve());
  }, Promise.resolve());
} finally { await browser.close(); }
