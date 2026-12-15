import { loadDirectory, sourcePaths, writeFilters } from '../../scripts/directory.js';
import { buildSearchIndex, createSearchEngine } from '../../scripts/search.js';
import { element, onNear } from '../../scripts/ui.js';

export async function renderSearch(block, paths) {
  const [data, { default: Fuse }] = await Promise.all([
    loadDirectory(paths, ['distilleries', 'brands', 'municipalities', 'glossary']),
    import('../../scripts/vendor/fuse/fuse.basic.min.mjs'),
  ]);
  const search = createSearchEngine(buildSearchIndex(data), Fuse);
  const identifier = `search-${crypto.randomUUID()}`;
  const input = element('input', {
    id: identifier,
    type: 'search',
    name: 'q',
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-controls': `${identifier}-results`,
    'aria-expanded': 'false',
    autocomplete: 'off',
  });
  const list = element('div', { id: `${identifier}-results`, role: 'listbox', 'aria-label': 'Search results' });
  const count = element('p', { role: 'status' });
  let active = -1;
  let options = [];
  const setActive = (index) => {
    active = index;
    options.forEach((option, current) => option.setAttribute('aria-selected', String(current === active)));
    if (options[active]) input.setAttribute('aria-activedescendant', options[active].id);
    else input.removeAttribute('aria-activedescendant');
  };
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  };
  const render = () => {
    const records = search(input.value);
    const groups = new Map();
    options = [];
    records.forEach((record, index) => {
      if (!groups.has(record.type)) {
        groups.set(record.type, element(
          'div',
          { role: 'group', 'aria-label': record.type },
          element('p', { class: 'site-search-group', 'aria-hidden': 'true' }, record.type),
        ));
      }
      const option = element('a', {
        id: `${identifier}-option-${index}`,
        href: record.url,
        role: 'option',
        tabindex: -1,
        'aria-selected': 'false',
      }, [element('strong', {}, record.name),
        element('span', {}, `${record.nom ? `NOM ${record.nom} | ` : ''}${record.detail || ''}`)]);
      option.addEventListener('click', (event) => {
        if (!record.nom || !document.querySelector('.tequila-map')) return;
        event.preventDefault();
        writeFilters({ nom: record.nom });
        window.dispatchEvent(new CustomEvent('tequila-select-nom', { detail: { nom: record.nom } }));
        document.querySelector('.tequila-map').scrollIntoView({ block: 'start' });
        close();
      });
      groups.get(record.type).append(option);
      options.push(option);
    });
    list.replaceChildren(...groups.values());
    options = [...list.querySelectorAll('[role="option"]')];
    list.hidden = !records.length;
    input.setAttribute('aria-expanded', String(Boolean(records.length)));
    setActive(-1);
    count.textContent = input.value.trim().length < 2 ? '' : `${records.length} results`;
    if (window.location.pathname === '/tequila/search') {
      const url = new URL(window.location.href);
      if (input.value) url.searchParams.set('q', input.value);
      else url.searchParams.delete('q');
      window.history.replaceState(null, '', url);
    }
  };
  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { close(); return; }
    if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      options[active]?.click();
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !options.length) return;
    event.preventDefault();
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
  });
  block.addEventListener('focusout', (event) => { if (!block.contains(event.relatedTarget)) close(); });
  input.value = new URL(window.location.href).searchParams.get('q')?.slice(0, 200) || '';
  block.replaceChildren(element('form', { action: '/tequila/search', method: 'get', role: 'search' }, [
    element('label', { for: identifier }, 'Search tequila records'), input,
    element('button', { type: 'submit' }, 'Search'),
  ]), count, list);
  render();
}

export default function decorate(block) {
  const paths = sourcePaths(block);
  onNear(block, () => renderSearch(block, paths));
}
