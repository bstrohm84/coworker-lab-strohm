import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { clearDataCache } from '../scripts/data.js';
import { defaultSources } from '../scripts/directory.js';
import { renderSearch } from '../blocks/site-search/site-search.js';
import { renderBrands } from '../blocks/brand-index/brand-index.js';
import detail from '../blocks/distillery-detail/distillery-detail.js';

const records = {
  distilleries: [{
    nom: '1001', name: '[SAMPLE] Agave One', confidence: 'high', municipality: 'Example',
  }],
  brands: [{
    slug: 'sample', nom: '1001', name: '[SAMPLE] Brand', additive_free: 'brand-claim',
  }],
  'do-municipalities': [{ municipality: 'Example', state: 'Example' }],
  glossary: [{ term: '[SAMPLE] Agave', definition: 'Example definition' }],
};

function setup(path = '/') {
  const dom = new JSDOM('<main><div class="block"></div></main>', { url: `https://example.com${path}` });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  globalThis.CustomEvent = dom.window.CustomEvent;
  clearDataCache();
  globalThis.fetch = async (url) => {
    const name = url.match(/\/data\/([a-z-]+)\.json/)[1];
    const data = records[name] || [];
    return { ok: true, json: async () => ({ data, total: data.length, offset: 0 }) };
  };
  return { dom, block: document.querySelector('.block') };
}

test('combobox exposes selected option and Escape collapses results', async () => {
  const { dom, block } = setup('/tequila/search?q=1001');
  await renderSearch(block, defaultSources);
  const input = block.querySelector('input');
  assert.equal(input.getAttribute('aria-expanded'), 'true');
  input.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowDown' }));
  assert.ok(input.getAttribute('aria-activedescendant'));
  input.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(input.getAttribute('aria-expanded'), 'false');
  const map = document.createElement('div');
  map.className = 'tequila-map';
  map.scrollIntoView = () => {};
  document.querySelector('main').append(map);
  block.querySelector('[role="option"]').click();
  assert.equal(new URL(window.location.href).searchParams.get('nom'), '1001');
  dom.window.close();
});

test('brand table preserves claim caveats and filter URL state', async () => {
  const { dom, block } = setup();
  await renderBrands(block, defaultSources);
  assert.match(block.textContent, /not independently verified/);
  const filter = block.querySelector('select[name="evidence"]');
  filter.value = 'third-party-verified';
  filter.dispatchEvent(new dom.window.Event('change'));
  assert.equal(block.querySelectorAll('tbody tr').length, 0);
  assert.match(window.location.search, /evidence=third-party-verified/);
  dom.window.close();
});

test('detail resolves NOM from route and exposes confidence and missing facts', async () => {
  const { dom, block } = setup('/tequila/distilleries/1001');
  await detail(block);
  assert.match(block.textContent, /NOM 1001/);
  assert.match(block.textContent, /Not documented/);
  assert.match(block.textContent, /not independently verified/);
  dom.window.close();
});
