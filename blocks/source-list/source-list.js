import { loadData, slug } from '../../scripts/data.js';
import {
  dataPath, element, message, safeURL,
} from '../../scripts/ui.js';

export default async function decorate(block) {
  try {
    const sources = await loadData(dataPath(block, '/data/sources.json'));
    const identifier = `sources-${crypto.randomUUID()}`;
    const search = element('input', { type: 'search', id: identifier, placeholder: 'ID or citation' });
    const count = element('p', { role: 'status' });
    const list = element('ol');
    const render = () => {
      const query = search.value.toLocaleLowerCase().trim();
      const filtered = sources.filter((source) => `${source.id} ${source.citation} ${source.type}`.toLocaleLowerCase().includes(query));
      list.replaceChildren(...filtered.map((source) => {
        const item = element('li', { id: slug(source.id), tabindex: -1 }, [
          element('strong', {}, source.id), element('p', {}, source.citation),
        ]);
        if (safeURL(source.url)) item.append(element('a', { href: source.url }, 'Original source'));
        if (source.accessed) item.append(element('p', { class: 'source-list-date' }, `Accessed ${source.accessed}`));
        if (source.notes) item.append(element('p', {}, source.notes));
        return item;
      }));
      count.textContent = `${filtered.length} sources`;
    };
    const target = () => {
      if (!window.location.hash) return;
      search.value = '';
      render();
      const item = document.getElementById(window.location.hash.slice(1));
      if (item && block.contains(item)) {
        item.scrollIntoView?.({ block: 'center' });
        item.focus({ preventScroll: true });
      }
    };
    search.addEventListener('input', render);
    window.addEventListener('hashchange', target);
    block.replaceChildren(element('label', { for: identifier }, 'Search sources'), search, count, list);
    render();
    target();
  } catch { message(block); }
}
