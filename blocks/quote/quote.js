import { element, rows } from '../../scripts/ui.js';

export default function decorate(block) {
  const [quote, attribution] = rows(block).flat();
  block.replaceChildren(element('figure', {}, [element('blockquote', {}, element('p', {}, quote || '')),
    element('figcaption', {}, attribution || '')]));
}
