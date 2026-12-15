import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { citationTokens, decorateReferences } from '../scripts/references.js';

test('citation parser accepts adjacent IDs and ignores unrelated brackets', () => {
  assert.deepEqual(citationTokens('Text [L-001][B-042] [SAMPLE]').map((token) => token.id), ['L-001', 'B-042']);
  assert.equal(citationTokens('[not a citation]').length, 0);
});

test('reference decoration preserves untrusted text without interpreting HTML', async () => {
  const dom = new JSDOM('<main><p>Evidence [L-001]</p><code>[L-001]</code></main>', { url: 'https://example.com' });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  globalThis.NodeFilter = dom.window.NodeFilter;
  const main = document.querySelector('main');
  await decorateReferences(main, { sources: [{ id: 'L-001', citation: '<img src=x onerror=alert(1)>' }] });
  assert.equal(main.querySelectorAll('button.cite').length, 1);
  assert.equal(main.querySelector('code').textContent, '[L-001]');
  assert.equal(main.querySelector('img'), null);
  await decorateReferences(main, { sources: [] });
  assert.equal(main.querySelectorAll('button.cite').length, 1);
  dom.window.close();
});
