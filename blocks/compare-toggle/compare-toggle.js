import { element, rows } from '../../scripts/ui.js';

export default function decorate(block) {
  const comparisons = rows(block).filter((row) => row.length >= 3);
  const traditional = element('button', { type: 'button', 'aria-pressed': 'true' }, 'Traditional');
  const industrial = element('button', { type: 'button', 'aria-pressed': 'false' }, 'Industrial');
  const content = element('dl', { 'aria-live': 'polite' });
  const select = (index) => {
    traditional.setAttribute('aria-pressed', String(index === 1));
    industrial.setAttribute('aria-pressed', String(index === 2));
    content.replaceChildren(...comparisons.flatMap((row) => [element('dt', {}, row[0]), element('dd', {}, row[index])]));
  };
  traditional.addEventListener('click', () => select(1));
  industrial.addEventListener('click', () => select(2));
  select(1);
  block.replaceChildren(element('div', { role: 'group', 'aria-label': 'Production comparison' }, [traditional, industrial]), content);
}
