import { element, rows, safeURL } from '../../scripts/ui.js';

export default function decorate(block) {
  if (block.querySelector('picture')) return;
  const values = rows(block).map((row) => row.join(' '));
  const link = block.querySelector('a[href]');
  const title = document.querySelector('h1') && !block.querySelector('h1') ? 'h2' : 'h1';
  const content = [element('p', { class: 'hero-kicker' }, values[0] || ''),
    element(title, {}, values[1] || document.title), element('p', { class: 'hero-dek' }, values[2] || '')];
  if (values[3]) {
    content.push(element(
      'ul',
      { class: 'hero-chips', 'aria-label': 'Article details' },
      values[3].split(',').map((chip) => element('li', {}, chip.trim())),
    ));
  }
  if (link && safeURL(link.href, true)) content.push(element('a', { class: 'button', href: link.href }, link.textContent));
  content.push(element('p', { class: 'hero-cue', 'aria-hidden': 'true' }, 'Continue into the field'));
  block.replaceChildren(...content);
}
