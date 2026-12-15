import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { fixtures } from './fixtures.mjs';

test('review fixtures have the requested counts and unmistakable sample labels', () => {
  assert.equal(fixtures.distilleries.length, 5);
  assert.equal(fixtures.brands.length, 12);
  assert.equal(fixtures.timeline.length, 20);
  Object.values(fixtures).flat().forEach((row) => {
    assert.match(row.name || row.title, /^\[SAMPLE\]/);
  });
});

test('master content inventory has 51 unique same-origin paths', async () => {
  const paths = JSON.parse(await readFile(new URL('../docs/routes.json', import.meta.url), 'utf8'));
  assert.equal(paths.length, 51);
  assert.equal(new Set(paths).size, paths.length);
  assert.equal(paths[0], '/');
  assert.equal(paths.includes('/tequila'), false);
  paths.forEach((path) => assert.match(path, /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/));
});

test('every block has a checked-in authoring contract', async () => {
  const entries = await readdir(new URL('../blocks/', import.meta.url), { withFileTypes: true });
  await Promise.all(entries.filter((entry) => entry.isDirectory()).map(async (entry) => {
    const text = await readFile(new URL(`../blocks/${entry.name}/README.md`, import.meta.url), 'utf8');
    assert.ok(text.includes('|'), `${entry.name} needs an authoring table`);
  }));
});
