import { loadData, sourceIds } from '../../scripts/data.js';
import { dataPath, element, onNear } from '../../scripts/ui.js';

export async function renderTimeline(block, source) {
  const events = await loadData(source);
  events.sort((first, second) => Number(first.year_start) - Number(second.year_start));
  const identifier = `timeline-${crypto.randomUUID()}`;
  const filter = element('select', { id: identifier });
  ['All', 'Official', 'Alternative', 'Disputed'].forEach((value) => filter.append(element('option', { value: value.toLowerCase() }, value)));
  const count = element('p', { role: 'status' });
  const track = element('ol', { class: 'timeline-track', 'aria-label': 'Historical events' });
  const render = () => {
    const visible = events.filter((event) => filter.value === 'all'
      || String(event.official_or_alt).toLowerCase().includes(filter.value));
    track.replaceChildren(...visible.map((event) => {
      const date = event.year_end && event.year_end !== event.year_start ? `${event.year_start} - ${event.year_end}` : event.year_start;
      const card = element('li', { tabindex: 0 }, [element('p', { class: 'timeline-year' }, date || 'Date uncertain'),
        element('h3', {}, event.title), element('p', {}, event.summary || ''),
        element('p', { class: 'timeline-status' }, event.official_or_alt || 'Unclassified'),
        element('p', {}, sourceIds(event.source_ids).map((id) => `[${id}]`).join(''))]);
      if (event.page_path) card.append(element('a', { href: event.page_path }, 'Read the account'));
      card.addEventListener('keydown', (key) => {
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key.key)) return;
        key.preventDefault();
        if (key.key === 'Home') track.firstElementChild?.focus();
        else if (key.key === 'End') track.lastElementChild?.focus();
        else (key.key === 'ArrowRight' ? card.nextElementSibling : card.previousElementSibling)?.focus();
      });
      return card;
    }));
    count.textContent = `${visible.length} events`;
  };
  const earlier = element('button', { type: 'button', 'aria-label': 'Earlier events' }, 'Earlier');
  const later = element('button', { type: 'button', 'aria-label': 'Later events' }, 'Later');
  earlier.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth, behavior: 'instant' }));
  later.addEventListener('click', () => track.scrollBy({ left: track.clientWidth, behavior: 'instant' }));
  filter.addEventListener('change', render);
  block.replaceChildren(
    element('label', { for: identifier }, 'Account type'),
    filter,
    count,
    track,
    element('div', { class: 'timeline-controls' }, [earlier, later]),
  );
  render();
}

export default function decorate(block) {
  const source = dataPath(block, '/data/timeline.json');
  onNear(block, () => renderTimeline(block, source));
}
