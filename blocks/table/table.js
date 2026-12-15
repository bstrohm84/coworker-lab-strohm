import { element } from '../../scripts/ui.js';

export default function decorate(block) {
  const authored = [...block.children].map((row) => [...row.children]);
  const table = element('table', {}, element('caption', {}, block.dataset.caption || 'Data table'));
  const head = element('thead');
  const body = element('tbody');
  authored.forEach((cells, index) => {
    const row = element('tr');
    cells.forEach((cell) => {
      const output = element(index === 0 ? 'th' : 'td', index === 0 ? { scope: 'col' } : {});
      output.append(...cell.childNodes);
      row.append(output);
    });
    (index === 0 ? head : body).append(row);
  });
  table.append(head, body);
  block.replaceChildren(element('div', {
    class: 'table-scroll',
    tabindex: 0,
    role: 'region',
    'aria-label': block.dataset.caption || 'Scrollable data table',
  }, table));
}
