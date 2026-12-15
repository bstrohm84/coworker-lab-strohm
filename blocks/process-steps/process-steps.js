import { element, rows, tabs } from '../../scripts/ui.js';
import { sourceIds } from '../../scripts/data.js';

export default function decorate(block) {
  const steps = rows(block).filter((row) => row[0]);
  if (!steps.length) return;
  const progress = element('progress', { max: steps.length, value: 1, 'aria-label': 'Process progress' });
  const count = element('p', { class: 'process-steps-count', 'aria-live': 'polite' });
  const view = tabs(steps.map((row) => row[0]), (index) => {
    const [title, description, standard, sources] = steps[index];
    progress.value = index + 1;
    count.textContent = `${index + 1} of ${steps.length}`;
    return [element('h3', {}, title), element('p', {}, description || ''),
      element('p', { class: 'process-steps-standard' }, `NOM says: ${standard || 'Not supplied.'}`),
      element('p', {}, sourceIds(sources).map((id) => `[${id}]`).join(''))];
  }, { label: 'Production steps' });
  const move = (offset) => view.select(Math.max(
    0,
    Math.min(steps.length - 1, Number(view.dataset.selected) + offset),
  ));
  const previous = element('button', { type: 'button', 'aria-label': 'Previous step' }, 'Previous');
  const next = element('button', { type: 'button', 'aria-label': 'Next step' }, 'Next');
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  block.replaceChildren(view, element('div', { class: 'process-steps-controls' }, [previous, count, next]), progress);
}
