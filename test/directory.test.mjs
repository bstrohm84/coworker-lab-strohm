import assert from 'node:assert/strict';
import { test } from 'node:test';
import Fuse from '../scripts/vendor/fuse/fuse.basic.min.mjs';
import { evidenceLabel, filterDirectory, readFilters } from '../scripts/directory.js';
import { buildSearchIndex, createSearchEngine } from '../scripts/search.js';

const distilleries = [
  {
    nom: '1001', name: '[SAMPLE] Agave One', municipality: 'Example', region: 'valley', confidence: 'high',
  },
  {
    nom: '1002', name: '[SAMPLE] Agave Two', municipality: 'Other', region: 'highlands', confidence: 'low',
  },
];
const brands = [
  {
    nom: '1001', name: '[SAMPLE] Brand', categories: 'blanco', additive_free: 'brand-claim',
  },
  {
    nom: '1002', name: '[SAMPLE] Other', categories: 'reposado', additive_free: 'third-party-verified',
  },
];

test('directory applies shared filters and hides low confidence except in review', () => {
  assert.equal(filterDirectory(distilleries, brands).length, 1);
  assert.equal(filterDirectory(distilleries, brands, {}, true).length, 2);
  assert.equal(filterDirectory(distilleries, brands, { evidence: 'third-party-verified' }).length, 0);
  assert.equal(filterDirectory(distilleries, brands, { q: 'Brand', category: 'blanco' }).length, 1);
  assert.match(evidenceLabel(brands[0]), /not independently verified/);
  assert.equal(evidenceLabel({ additive_free: 'unknown' }), 'Unverified');
  assert.equal(readFilters('https://example.com/?nom=1001&region=valley').nom, '1001');
});

test('proven fuzzy search tolerates typos and ranks exact NOM first', () => {
  const search = createSearchEngine(buildSearchIndex({ distilleries, brands }), Fuse);
  assert.equal(search('1001')[0].type, 'NOM');
  assert.ok(search('Agvae One').some((record) => record.name.includes('One')));
  assert.equal(search('a').length, 0);
  assert.equal(search('<script>outside-no-match').length, 0);
});
