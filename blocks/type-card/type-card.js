import { element, rows, tabs } from '../../scripts/ui.js';
import { sourceIds } from '../../scripts/data.js';

export default function decorate(block) {
  const types = rows(block).filter((row) => row[0]);
  if (!types.length) return;
  block.replaceChildren(tabs(types.map((row) => row[0]), (index) => {
    const [name, subtitle, months, description, sources] = types[index];
    const numbers = (months || '').match(/\d+(?:\.\d+)?/g) || ['0'];
    const duration = Math.min(60, Math.max(...numbers.map(Number)));
    return [element('h3', {}, name), element('p', { class: 'type-card-subtitle' }, subtitle || ''),
      element('p', {}, `Aging: ${months || 'Not specified'} months`),
      element('meter', {
        min: 0, max: 60, value: duration, 'aria-label': `${name} aging in months`,
      }, months || '0'),
      element('p', {}, description || ''),
      element('p', {}, sourceIds(sources).map((id) => `[${id}]`).join(''))];
  }, { label: 'Tequila categories' }));
}
