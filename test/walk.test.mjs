import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { decorateSectionMetadata, decorateWalkingSections, parseDepth } from '../scripts/sections.js';

test('depth values are finite and bounded', () => {
  assert.equal(parseDepth(' 1.5 '), 1.5);
  assert.equal(parseDepth('-9'), -2);
  assert.equal(parseDepth('9'), 2);
  assert.equal(parseDepth('Infinity'), 0);
  assert.equal(parseDepth('bad'), 0);
  assert.equal(parseDepth(''), 0);
});

test('metadata becomes section classes and validated attributes before wrapping', () => {
  const dom = new JSDOM(`<main><div><h2>A stop</h2>
    <div class="section-metadata">
      <div><div>Style</div><div>right, card, mid, invalid style</div></div>
      <div><div>Walk</div><div>First stop</div></div>
      <div><div>Depth</div><div>8</div></div>
      <div><div>Style</div></div>
    </div></div><div><h2>Ordinary section</h2></div></main>`);
  globalThis.document = dom.window.document;
  const main = document.querySelector('main');
  decorateSectionMetadata(main);
  const section = main.firstElementChild;
  assert.equal(section.dataset.walk, 'First stop');
  assert.equal(section.dataset.depth, '2');
  assert.equal(section.className, 'right card mid');
  assert.equal(main.querySelector('.section-metadata'), null);
  [...main.children].forEach((element) => element.classList.add('section'));
  decorateWalkingSections(main);
  decorateWalkingSections(main);
  assert.equal(section.id, 'walk-first-stop');
  assert.equal(section.querySelectorAll('.walk-content').length, 1);
  assert.equal(main.lastElementChild.querySelector('.walk-content'), null);
  dom.window.close();
});

test('anchors are unique and gaps never hide authored content', () => {
  const dom = new JSDOM(`<main>
    <div class="section gap" data-walk="Same"></div>
    <div class="section gap" data-walk="Same"><p>Keep this visible</p></div>
    <div class="section card" id="authored-anchor" data-walk="Same"></div>
    </main>`);
  globalThis.document = dom.window.document;
  const main = document.querySelector('main');
  decorateWalkingSections(main);
  assert.equal(main.children[0].id, 'walk-same');
  assert.equal(main.children[1].id, 'walk-same-2');
  assert.equal(main.children[2].id, 'authored-anchor');
  assert.equal(main.children[0].getAttribute('aria-hidden'), 'true');
  assert.equal(main.children[1].hasAttribute('aria-hidden'), false);
  dom.window.close();
});

test('motion honors system preference, explicit choice, and unavailable storage', async () => {
  const dom = new JSDOM('<main></main>', { url: 'https://example.com' });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  globalThis.CustomEvent = dom.window.CustomEvent;
  globalThis.localStorage = dom.window.localStorage;
  let onPreference;
  const preference = {
    matches: true,
    addEventListener(type, listener) { onPreference = listener; },
  };
  window.matchMedia = () => preference;
  const { initMotion, getMotion, setMotion } = await import('../scripts/motion.js');
  initMotion();
  assert.equal(getMotion(), false);
  assert.equal(document.documentElement.dataset.motion, 'off');
  preference.matches = false;
  onPreference();
  assert.equal(getMotion(), true);
  setMotion(false);
  assert.equal(localStorage.getItem('tequila-motion'), 'off');
  onPreference();
  assert.equal(getMotion(), false);
  globalThis.localStorage = {
    getItem() { throw new Error('Storage blocked'); },
    setItem() { throw new Error('Storage blocked'); },
  };
  assert.doesNotThrow(() => setMotion(true));
  assert.equal(getMotion(), true);
  dom.window.close();
});

test('field is static with reduced motion, settles when enabled, and cleans up', async () => {
  const dom = new JSDOM('<main></main>', { url: 'https://example.com', pretendToBeVisual: true });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  globalThis.CustomEvent = dom.window.CustomEvent;
  globalThis.localStorage = dom.window.localStorage;
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 5000 });
  Object.defineProperty(window, 'devicePixelRatio', { value: 3 });
  let draws = 0;
  const gradient = { addColorStop() {} };
  const context = new Proxy({
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    drawImage() { draws += 1; },
  }, { get: (target, key) => target[key] ?? (() => {}) });
  dom.window.HTMLCanvasElement.prototype.getContext = () => context;
  const frames = new Map();
  let nextFrame = 0;
  globalThis.requestAnimationFrame = (callback) => {
    nextFrame += 1;
    frames.set(nextFrame, callback);
    return nextFrame;
  };
  globalThis.cancelAnimationFrame = (identifier) => frames.delete(identifier);
  const drain = () => {
    let remaining = 400;
    while (frames.size && remaining > 0) {
      const callbacks = [...frames.values()];
      frames.clear();
      callbacks.forEach((callback) => callback(1000));
      remaining -= 1;
    }
    assert.ok(remaining > 0, 'animation must settle rather than loop indefinitely');
  };
  const { initField, setMotion } = await import('../scripts/field.js');
  const field = initField({ reducedMotion: true });
  assert.equal(initField(), field);
  assert.equal(document.querySelectorAll('.field-bg').length, 1);
  assert.equal(document.body.firstElementChild.getAttribute('aria-hidden'), 'true');
  assert.equal(document.body.firstElementChild.width, Math.round(window.innerWidth * 1.5));
  drain();
  assert.ok(draws > 0);
  const staticDraws = draws;
  window.scrollY = 1200;
  window.dispatchEvent(new window.Event('scroll'));
  drain();
  assert.equal(draws, staticDraws);
  setMotion(true);
  drain();
  assert.ok(draws > staticDraws);
  assert.equal(frames.size, 0);
  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new window.Event('visibilitychange'));
  window.dispatchEvent(new window.Event('scroll'));
  assert.equal(frames.size, 0);
  Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  document.dispatchEvent(new window.Event('visibilitychange'));
  assert.equal(frames.size, 1);
  field.destroy();
  assert.equal(frames.size, 0);
  assert.equal(document.querySelector('.field-bg'), null);
  dom.window.close();
});
