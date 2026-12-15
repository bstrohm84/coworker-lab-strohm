import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { clearDataCache } from '../scripts/data.js';
import { defaultSources } from '../scripts/directory.js';
import { renderMap } from '../blocks/tequila-map/tequila-map.js';

test('engine failure retains a focusable schematic and identically filtered list', async () => {
  const dom = new JSDOM('<main><div class="tequila-map"></div></main>', { url: 'https://example.com' });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  clearDataCache();
  const records = {
    distilleries: [
      {
        nom: '1001', name: '[SAMPLE] High', lat: '20', lng: '-103', confidence: 'high',
      },
      {
        nom: '1002', name: '[SAMPLE] Low', lat: '21', lng: '-104', confidence: 'low',
      },
    ],
    brands: [],
    'do-municipalities': [],
    'do-municipality-centroids': [{
      municipality: 'Example', state: 'Example', lat: '20', lng: '-103',
    }],
  };
  globalThis.fetch = async (url) => {
    const data = records[url.match(/\/data\/([a-z-]+)\.json/)[1]];
    return { ok: true, json: async () => ({ data, total: data.length, offset: 0 }) };
  };
  const block = document.querySelector('.tequila-map');
  await renderMap(block, defaultSources, { engineFactory: async () => { throw new Error('Offline'); } });
  assert.equal(block.querySelectorAll('svg [role="button"]').length, 1);
  assert.equal(block.querySelectorAll('.tequila-map-list li').length, 1);
  assert.equal(block.querySelector('input[type="checkbox"]').checked, false);
  block.querySelector('svg [role="button"]').dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter' }));
  assert.match(block.querySelector('.tequila-map-detail').textContent, /NOM 1001/);
  const search = block.querySelector('input[type="search"]');
  search.value = 'no match';
  search.dispatchEvent(new dom.window.Event('input'));
  assert.equal(block.querySelectorAll('.tequila-map-list li').length, 0);
  assert.equal(block.querySelectorAll('svg [role="button"]').length, 0);
  dom.window.close();
});
