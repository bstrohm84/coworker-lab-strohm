import { element, rows } from '../../scripts/ui.js';

export default function decorate(block) {
  const flavors = rows(block).filter((row) => row[0]);
  const namespace = 'http://www.w3.org/2000/svg';
  const wheel = document.createElementNS(namespace, 'svg');
  wheel.setAttribute('viewBox', '0 0 320 320');
  wheel.setAttribute('aria-hidden', 'true');
  const colors = ['#5f8a97', '#e0a030', '#b4532a', '#2f7d5b', '#a9c3c8', '#7b4a32'];
  const detail = element('p', { 'aria-live': 'polite' });
  const controls = element('div', { class: 'flavor-wheel-controls', role: 'group', 'aria-label': 'Flavor categories' });
  const table = element('table', {}, [element('caption', {}, 'Flavor descriptors and evidence'),
    element('thead', {}, element('tr', {}, ['Category', 'Descriptors', 'Evidence'].map((text) => element('th', { scope: 'col' }, text))))]);
  const body = element('tbody');
  flavors.forEach(([category, descriptors, evidence], index) => {
    const start = (index * Math.PI * 2) / flavors.length;
    const end = ((index + 1) * Math.PI * 2) / flavors.length;
    const path = document.createElementNS(namespace, 'path');
    const position = (angle) => `${160 + 150 * Math.cos(angle)} ${160 + 150 * Math.sin(angle)}`;
    path.setAttribute('d', `M160 160 L${position(start)} A150 150 0 ${end - start > Math.PI ? 1 : 0} 1 ${position(end)} Z`);
    path.setAttribute('fill', colors[index % colors.length]);
    path.setAttribute('stroke', '#fbf6ea');
    wheel.append(path);
    const button = element('button', { type: 'button', 'aria-pressed': String(index === 0) }, category);
    const select = () => {
      [...controls.children].forEach((control) => control.setAttribute('aria-pressed', String(control === button)));
      [...wheel.children].forEach((slice) => slice.setAttribute('opacity', slice === path ? '1' : '0.5'));
      detail.textContent = `${category}: ${descriptors || ''} ${evidence || ''}`;
    };
    button.addEventListener('click', select);
    controls.append(button);
    body.append(element('tr', {}, [category, descriptors || '', evidence || 'Not supplied'].map((text) => element('td', {}, text))));
    if (index === 0) detail.textContent = `${category}: ${descriptors || ''} ${evidence || ''}`;
  });
  table.append(body);
  block.replaceChildren(wheel, controls, detail, table);
}
