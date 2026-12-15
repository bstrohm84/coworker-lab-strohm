import { loadData, slug, sourceIds } from '../../scripts/data.js';
import { dataPath, element, message } from '../../scripts/ui.js';

export default async function decorate(block) {
  try {
    const terms = await loadData(dataPath(block, '/data/glossary.json'));
    const identifier = `glossary-${crypto.randomUUID()}`;
    const input = element('input', { id: identifier, type: 'search', placeholder: 'Find a term' });
    const count = element('p', { role: 'status' });
    const definitions = element('div');
    const alphabet = element('nav', { 'aria-label': 'Glossary letters' });
    const render = () => {
      const query = input.value.toLocaleLowerCase().trim();
      const results = terms.filter((term) => `${term.term} ${term.spanish} ${term.definition}`.toLocaleLowerCase().includes(query))
        .sort((first, second) => first.term.localeCompare(second.term));
      const letters = new Set();
      const nodes = [];
      results.forEach((term) => {
        const letter = slug(term.term)[0]?.toUpperCase() || '#';
        if (!letters.has(letter)) {
          letters.add(letter);
          nodes.push(element('h3', { id: `${identifier}-${letter}`, class: 'glossary-letter' }, letter));
        }
        const definition = element('dl', {}, element('dt', { id: slug(term.term) }, [term.term,
          term.spanish ? element('span', { lang: 'es' }, ` (${term.spanish})`) : null]));
        const related = String(term.see_also || '').split(/[;,]/).map((text) => text.trim()).filter(Boolean);
        const evidence = sourceIds(term.source_ids).map((id) => `[${id}]`).join('');
        definition.append(element('dd', {}, [element('p', {}, `${term.definition} ${evidence}`),
          ...related.map((text) => element('a', { href: `#${slug(text)}` }, text))]));
        nodes.push(definition);
      });
      definitions.replaceChildren(...nodes);
      alphabet.replaceChildren(...[...letters].map((letter) => element('a', { href: `#${identifier}-${letter}` }, letter)));
      count.textContent = `${results.length} terms`;
    };
    input.addEventListener('input', render);
    block.replaceChildren(element('label', { for: identifier }, 'Search glossary'), input, count, alphabet, definitions);
    render();
  } catch { message(block); }
}
