import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const cases = {
  'walk-nav': { rows: [], selector: 'nav' },
  'type-card': { rows: [['[SAMPLE] Category', 'Subtitle', '2-12', 'Description', 'L-001']], selector: 'meter' },
  faq: { rows: [['[SAMPLE] Question?', 'Answer [L-001]']], selector: 'details' },
  table: { rows: [['Heading', 'Heading'], ['Value', 'Value']], selector: 'th[scope="col"]' },
  'article-nav': { rows: [], selector: 'nav' },
  'flavor-wheel': { rows: [['[SAMPLE] Herbal', 'Descriptor', 'L-001'], ['Floral', 'Other']], selector: 'svg' },
  hero: { rows: [['[SAMPLE]'], ['Title'], ['Introduction'], ['Draft, Sample'], ['Start']], selector: 'h1' },
  'key-facts': { rows: [['12', '+', '[SAMPLE] fact', 'L-001']], selector: 'dt' },
  'process-steps': { rows: [['First', 'Description', 'Standard', 'L-001'], ['Second', 'Next']], selector: '[role="tab"]' },
  'compare-toggle': { rows: [['[SAMPLE] Aspect', 'Traditional', 'Industrial']], selector: '[aria-pressed]' },
  quote: { rows: [['[SAMPLE] Quotation', 'Attribution']], selector: 'blockquote' },
  'callout-disputed': { rows: [['Official', 'First', 'L-001'], ['Alternative', 'Other'], ['Status', 'Unresolved']], selector: '[role="tab"]' },
};

Object.entries(cases).forEach(([name, fixture]) => {
  test(`${name} decorates defensively using text nodes and accessible controls`, async () => {
    const dom = new JSDOM('<main><div class="block"></div></main>', { url: 'https://example.com' });
    globalThis.document = dom.window.document;
    globalThis.window = dom.window;
    globalThis.MutationObserver = dom.window.MutationObserver;
    const block = document.querySelector('.block');
    fixture.rows.forEach((cells) => {
      const row = document.createElement('div');
      cells.forEach((text) => {
        const cell = document.createElement('div');
        cell.textContent = text;
        row.append(cell);
      });
      block.append(row);
    });
    const { default: decorate } = await import(`../blocks/${name}/${name}.js`);
    await decorate(block);
    assert.ok(block.querySelector(fixture.selector));
    assert.equal(block.querySelector('script:not([type="application/ld+json"])'), null);
    const tabs = [...block.querySelectorAll('[role="tab"]')];
    if (tabs.length > 1) {
      tabs[0].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
      assert.equal(tabs[1].tabIndex, 0);
    }
    const toggles = block.querySelectorAll('[aria-pressed]');
    if (toggles.length) {
      toggles[1].click();
      assert.equal(toggles[1].getAttribute('aria-pressed'), 'true');
      assert.equal(toggles[0].getAttribute('aria-pressed'), 'false');
    }
    const empty = document.createElement('div');
    await decorate(empty);
    dom.window.close();
  });
});
