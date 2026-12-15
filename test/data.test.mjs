import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clearDataCache, loadData, coordinates, slug, sourceIds,
} from '../scripts/data.js';
import { safeURL } from '../scripts/ui.js';

test('data paging advances by raw rows, trims strings, and retains extra columns', async () => {
  clearDataCache();
  const requests = [];
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    const fetcher = async (url) => {
      requests.push(url);
      const offset = Number(new URL(url, 'https://example.com').searchParams.get('offset'));
      return {
        ok: true,
        json: async () => ({
          total: 3,
          offset,
          data: offset === 0 ? [{ nom: ' 1068 ', name: ' Sample ', extra: ' keep ' }, null]
            : [{ nom: '1102', name: 'Second' }],
        }),
      };
    };
    const result = await loadData('/data/distilleries.json', { fetcher, pageSize: 2 });
    assert.equal(result.length, 2);
    assert.equal(result[0].nom, '1068');
    assert.equal(result[0].extra, 'keep');
    assert.match(requests[1], /offset=2$/);
    assert.equal(await loadData('/data/distilleries.json', { fetcher }), result);
    assert.equal(requests.length, 2);
  } finally {
    console.warn = originalWarn;
  }
});

test('failed or stalled requests are not cached', async () => {
  clearDataCache();
  await assert.rejects(loadData('/data/brands.json', {
    fetcher: async () => ({ ok: false }),
  }));
  await assert.rejects(loadData('/data/brands.json', {
    fetcher: async () => ({ ok: true, json: async () => ({ total: 1, offset: 0, data: [] }) }),
  }), /advance/);
  const result = await loadData('/data/brands.json', {
    fetcher: async () => ({ ok: true, json: async () => ({ total: 0, offset: 0, data: [] }) }),
  });
  assert.deepEqual(result, []);
  await assert.rejects(loadData('https://outside.example/data/brands.json'));
});

test('URLs, coordinates, identifiers, and slugs are validated', () => {
  assert.equal(safeURL(''), '');
  assert.equal(safeURL('https://user:password@example.com'), '');
  assert.equal(safeURL('javascript:alert(1)'), '');
  assert.equal(safeURL('https://outside.example/', true), '');
  assert.deepEqual(coordinates({ lat: '20', lng: '-103' }), [20, -103]);
  assert.equal(coordinates({ lat: '', lng: '' }), null);
  assert.equal(coordinates({ lat: '200', lng: '0' }), null);
  assert.equal(slug('Blue Weber agave'), 'blue-weber-agave');
  assert.deepEqual(sourceIds('[L-001];L-001; [B-042]'), ['L-001', 'B-042']);
});
