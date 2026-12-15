import { loadData, slug } from './data.js';
import { element, safeURL } from './ui.js';

export function citationTokens(text) {
  return [...text.matchAll(/\[([A-Z]+-\d+)\]/g)]
    .map((match) => ({ id: match[1], text: match[0], index: match.index }));
}

function showSource(button, source, identifier) {
  const dialog = element('dialog', { class: 'citation-dialog', 'aria-label': `Source ${identifier}` });
  const close = element('button', { type: 'button', 'aria-label': 'Close source' }, 'Close');
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    button.focus();
  }, { once: true });
  dialog.append(
    element('h2', {}, identifier),
    element('p', {}, source?.citation || 'Source not available.'),
    element('a', { href: `/tequila/sources#${slug(identifier)}` }, 'View in source list'),
  );
  if (source && safeURL(source.url)) dialog.append(element('p', {}, element('a', { href: source.url }, 'Open original source')));
  dialog.append(close);
  document.body.append(dialog);
  dialog.showModal();
}

export async function decorateReferences(root, supplied = {}) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const candidates = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const excluded = 'a, button, select, option, input, label, legend, summary, script, style, code, textarea, svg, .source-list';
    if (!node.parentElement.closest(excluded)
      && citationTokens(node.textContent).length) candidates.push(node);
  }
  const links = [...root.querySelectorAll('a[href*="/tequila/learn/glossary#"]')]
    .filter((link) => !link.closest('.glossary-term'));
  if (!candidates.length && !links.length) return;
  let sources = supplied.sources || [];
  let glossary = supplied.glossary || [];
  try {
    [sources, glossary] = await Promise.all([
      candidates.length && !supplied.sources ? loadData('/data/sources.json') : sources,
      links.length && !supplied.glossary ? loadData('/data/glossary.json') : glossary,
    ]);
  } catch {
    return;
  }
  const lookup = new Map(sources.map((source) => [source.id, source]));
  candidates.forEach((node) => {
    if (!root.contains(node)) return;
    const fragment = document.createDocumentFragment();
    let position = 0;
    citationTokens(node.textContent).forEach((token) => {
      fragment.append(node.textContent.slice(position, token.index));
      const button = element('button', {
        type: 'button',
        class: 'cite',
        'aria-label': `Read source ${token.id}`,
      }, token.text);
      button.addEventListener('click', () => showSource(button, lookup.get(token.id), token.id));
      fragment.append(button);
      position = token.index + token.text.length;
    });
    fragment.append(node.textContent.slice(position));
    node.replaceWith(fragment);
  });
  links.forEach((link) => {
    const url = new URL(link.href);
    if (url.origin !== window.location.origin) return;
    const anchor = slug(decodeURIComponent(url.hash.slice(1)));
    const term = glossary.find((entry) => slug(entry.term) === anchor);
    if (!term) return;
    const wrapper = element('span', { class: 'glossary-term' });
    const tooltip = element('span', {
      class: 'glossary-tooltip',
      role: 'tooltip',
      id: `term-${crypto.randomUUID()}`,
    }, term.definition);
    link.setAttribute('aria-describedby', tooltip.id);
    link.replaceWith(wrapper);
    wrapper.append(link, tooltip);
    link.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') wrapper.dataset.dismissed = 'true';
    });
    wrapper.addEventListener('mouseleave', () => delete wrapper.dataset.dismissed);
    link.addEventListener('blur', () => delete wrapper.dataset.dismissed);
  });
}

export function observeReferences(root) {
  let pending = false;
  const refresh = () => {
    if (pending) return;
    pending = true;
    window.setTimeout(async () => {
      try { await decorateReferences(root); } finally { pending = false; }
    }, 100);
  };
  new MutationObserver(refresh).observe(root, { subtree: true, childList: true });
  refresh();
}
