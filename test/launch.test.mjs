import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { isPreview } from '../scripts/site-config.js';
import ageGate from '../scripts/age-gate.js';
import corrections from '../blocks/corrections-cta/corrections-cta.js';
import { buildStructuredData } from '../scripts/structured-data.js';

function setup(url = 'https://example.com') {
  const dom = new JSDOM('<main><h1>[SAMPLE] Article</h1><div class="block"></div></main>', { url });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  dom.window.HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
  dom.window.HTMLDialogElement.prototype.close = function close() { this.open = false; };
  return { dom, block: document.querySelector('.block') };
}

test('age policy cannot be bypassed with preview-like production host names', () => {
  assert.equal(isPreview('localhost'), true);
  assert.equal(isPreview('branch--site--owner.aem.page'), true);
  assert.equal(isPreview('branch--site--owner.aem.page.attacker.example'), false);
  const { dom } = setup('https://example.com/?dev=1');
  ageGate();
  assert.equal(document.querySelector('main').previousElementSibling.className, 'age-notice');
  assert.ok(document.querySelector('dialog[open]'));
  const checkbox = document.querySelector('dialog input');
  checkbox.checked = true;
  checkbox.dispatchEvent(new dom.window.Event('change'));
  document.querySelector('dialog button').click();
  assert.equal(window.sessionStorage.getItem('tequila-age-confirmed-v1'), 'yes');
  assert.equal(document.querySelector('dialog'), null);
  dom.window.close();
});

test('corrections stay disabled without an approved endpoint', () => {
  const { dom, block } = setup();
  corrections(block);
  block.querySelector('button').click();
  assert.equal(block.querySelector('form').hidden, false);
  assert.equal(block.querySelector('button[type="submit"]').disabled, true);
  assert.match(block.textContent, /No information will be sent/);
  dom.window.close();
});

test('article schema comes from explicit metadata without fabricated dates', () => {
  const { dom } = setup('https://example.com/tequila/learn/agave');
  const meta = document.createElement('meta');
  meta.name = 'template'; meta.content = 'article'; document.head.append(meta);
  const graph = buildStructuredData();
  assert.equal(graph[0]['@type'], 'Article');
  assert.equal(graph[0].datePublished, undefined);
  assert.equal(graph[1].itemListElement.length, 3);
  assert.equal(graph[1].itemListElement[0].item, 'https://example.com/');
  dom.window.close();
});
