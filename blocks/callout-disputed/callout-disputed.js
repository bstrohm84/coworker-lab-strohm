import { element, rows, tabs } from '../../scripts/ui.js';
import { sourceIds } from '../../scripts/data.js';

export default function decorate(block) {
  const accounts = rows(block).filter((row) => row[0]);
  const status = accounts.find((row) => row[0].toLowerCase() === 'status');
  const statements = accounts.filter((row) => row !== status);
  const content = [];
  if (status) content.push(element('p', { class: 'callout-disputed-status' }, `Status: ${status[1] || 'Unresolved'} ${sourceIds(status[2]).map((id) => `[${id}]`).join('')}`));
  if (statements.length) {
    content.push(tabs(statements.map((row) => row[0]), (index) => [
      element('p', {}, statements[index][1] || ''),
      element('p', {}, sourceIds(statements[index][2]).map((id) => `[${id}]`).join('')),
    ], { label: 'Historical accounts' }));
  }
  block.replaceChildren(...content);
}
