import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { decorateArticleSections, isArticlePath } from '../scripts/articles.js';
import { decorateWalkingSections } from '../scripts/sections.js';
import readNavigationGroups from '../scripts/navigation.js';

test('editorial routes become chapters without rewriting headings, evidence or blocks', () => {
  const dom = new JSDOM('<main><div><h1 id="title">The craft</h1><p>Opening.</p><h2 id="cooking">Cooking</h2><p>Evidence [L-001] <a href="/source">source</a>.</p><div class="table"><div><div>Original cell</div></div></div><h2 id="fermentation">Fermentation</h2><h3>Yeast</h3><p>Original detail.</p></div><div></div></main>');
  const main = dom.window.document.querySelector('main');
  globalThis.document = dom.window.document;
  const table = main.querySelector('.table');
  decorateArticleSections(main, '/tequila/making-tequila/from-agave-to-bottle');
  assert.equal(main.children.length, 3);
  assert.ok(main.firstElementChild.classList.contains('intro'));
  assert.equal(main.querySelectorAll('.article-chapter').length, 2);
  assert.equal(main.querySelector('#cooking').parentElement.dataset.walk, 'Cooking');
  assert.equal(main.querySelector('.table'), table);
  assert.match(main.textContent, /Evidence \[L-001\]/);
  assert.equal(main.querySelector('a[href="/source"]').getAttribute('href'), '/source');
  assert.equal(main.querySelector('h3').parentElement.querySelector('h2').id, 'fermentation');
  [...main.children].forEach((section) => section.classList.add('section'));
  decorateWalkingSections(main);
  assert.equal(main.querySelectorAll('.walk-stop').length, 3);
  decorateArticleSections(main, '/tequila/making-tequila/from-agave-to-bottle');
  assert.equal(main.children.length, 3);
  dom.window.close();
});

test('immersive article routing excludes tools, individual NOMs, home and bibliography', () => {
  ['/tequila/history/origins', '/tequila/traditions/', '/tequila/regions/los-altos', '/tequila/learn/educator-kit'].forEach((path) => assert.equal(isArticlePath(path), true));
  ['/', '/tequila/', '/tequila/distilleries', '/tequila/distilleries/1102', '/tequila/brands', '/tequila/learn/glossary', '/tequila/learn/timeline', '/tequila/sources'].forEach((path) => assert.equal(isArticlePath(path), false));
  const dom = new JSDOM('<main><div data-walk="Authored"><h1>Original</h1><p>Keep this structure.</p></div></main>');
  const main = dom.window.document.querySelector('main');
  const section = main.firstElementChild;
  decorateArticleSections(main, '/tequila/history/origins');
  assert.equal(main.firstElementChild, section);
  assert.equal(section.dataset.walk, 'Authored');
  dom.window.close();
});

test('navigation groups preserve authored labels, all six groups and every safe link', () => {
  const dom = new JSDOM('<nav><div class="nav-sections"><div class="default-content-wrapper"><ul></ul></div></div></nav>', { url: 'https://example.com' });
  const list = dom.window.document.querySelector('ul');
  ['The story', 'Craft', 'Additive-free', 'Explore', 'Learn', 'Sources'].forEach((label, index) => {
    const group = dom.window.document.createElement('li');
    const name = dom.window.document.createElement('p');
    name.textContent = label;
    const children = dom.window.document.createElement('ul');
    const link = dom.window.document.createElement('a');
    link.href = `/tequila/page-${index}`;
    link.textContent = `Authored option ${index}`;
    children.append(link);
    group.append(name, children);
    list.append(group);
  });
  const groups = readNavigationGroups(dom.window.document.querySelector('nav'));
  assert.deepEqual(groups.map((group) => group.label), ['The story', 'Craft', 'Additive-free', 'Explore', 'Learn', 'Sources']);
  assert.equal(groups.flatMap((group) => group.items).length, 6);
  assert.equal(groups[3].items[0].label, 'Authored option 3');
  assert.equal(groups[3].items[0].url, 'https://example.com/tequila/page-3');
  dom.window.close();
});

test('a leading article photo becomes hero media instead of hiding the opening title below it', () => {
  const dom = new JSDOM('<main><div><picture><img src="/media.jpg" alt="Agave harvest"></picture><h1>Harvest</h1><p>Introduction</p><h2>Fields</h2><p>Detail</p></div></main>');
  globalThis.document = dom.window.document;
  const main = dom.window.document.querySelector('main');
  const image = main.querySelector('img');
  decorateArticleSections(main, '/tequila/making-tequila/farming-and-harvest');
  assert.ok(main.firstElementChild.classList.contains('intro'));
  assert.equal(main.querySelector('.intro .article-hero-image img'), image);
  assert.equal(image.alt, 'Agave harvest');
  assert.equal(main.querySelectorAll('h1').length, 1);
  dom.window.close();
});

test('only the exact production table contract becomes interactive process steps', () => {
  const dom = new JSDOM('<main><div><h1>Production</h1><h2>Six steps</h2><div class="table"><div><div>Step</div><div>What happens</div><div>What the NOM says</div><div>Source</div></div><div><div>Jima</div><div>Harvest</div><div>Original standard text</div><div>[M-001]</div></div></div><div class="table"><div><div>Other table</div></div></div></div></main>');
  globalThis.document = dom.window.document;
  const main = dom.window.document.querySelector('main');
  const original = main.querySelector('.table').lastElementChild;
  decorateArticleSections(main, '/tequila/making-tequila/from-agave-to-bottle');
  assert.equal(main.querySelectorAll('.process-steps').length, 1);
  assert.equal(main.querySelectorAll('.table').length, 1);
  assert.equal(main.querySelector('.process-steps').firstElementChild, original);
  assert.match(original.textContent, /Original standard text\[M-001\]/);
  dom.window.close();
});
