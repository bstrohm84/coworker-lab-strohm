import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.CRAWL_BASE_URL || 'http://localhost:3000';
const inventory = JSON.parse(await readFile(new URL('../docs/routes.json', import.meta.url), 'utf8'));
const paths = process.env.CRAWL_PATHS ? process.env.CRAWL_PATHS.split(',') : inventory;
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const results = [];
try {
  await paths.reduce(async (previous, path) => {
    await previous;
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    const onError = (error) => { if (errors.length < 20) errors.push(error.message); };
    const onConsole = (entry) => {
      if (entry.type() === 'error' && errors.length < 20) errors.push(entry.text());
    };
    page.on('pageerror', onError);
    page.on('console', onConsole);
    let status = 0;
    try {
      const response = await page.goto(new URL(path, base).href, { waitUntil: 'load', timeout: 15000 });
      status = response.status();
      if (status < 400) {
        await page.waitForFunction(() => document.querySelector('.walk-motion')
          && [...document.querySelectorAll('[data-block-name]')]
            .every((block) => block.dataset.blockStatus === 'loaded'), null, { timeout: 10000 });
      }
    } catch (error) { errors.push(error.message.slice(0, 400)); } finally {
      page.off('pageerror', onError);
      page.off('console', onConsole);
    }
    results.push({ path, status, errors });
    await page.close();
  }, Promise.resolve());
} finally { await browser.close(); }
await mkdir('docs/review', { recursive: true });
await writeFile('docs/review/crawl.json', `${JSON.stringify({ base, results }, null, 2)}\n`);
const failed = results.filter((result) => {
  const invalidStatus = !result.status || result.status >= 400;
  return invalidStatus || result.errors.length;
});
const summary = { checked: results.length, failed: failed.length, failures: failed };
console.log(JSON.stringify(summary, null, 2));
process.exitCode = failed.length ? 1 : 0;
