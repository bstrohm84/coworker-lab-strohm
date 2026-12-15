import {
  directoryControls, distilleryPath, evidenceLabel, filterDirectory, loadDirectory,
  readFilters, sourcePaths, writeFilters,
} from '../../scripts/directory.js';
import { sourceIds } from '../../scripts/data.js';
import { element, onNear } from '../../scripts/ui.js';

export async function renderBrands(block, paths) {
  const data = await loadDirectory(paths);
  const state = readFilters();
  const review = new URL(window.location.href).searchParams.get('review') === '1';
  const count = element('p', { role: 'status' });
  const body = element('tbody');
  const table = element('table', {}, [element('caption', {}, 'Brand / NOM associations'),
    element('thead', {}, element('tr', {}, ['Brand', 'NOM / distillery', 'Categories', 'Additive-free evidence', 'Association evidence', 'Sources']
      .map((label) => element('th', { scope: 'col' }, label)))), body]);
  const render = (updateURL = true) => {
    const visible = filterDirectory(data.distilleries, data.brands, state, review);
    const lookup = new Map(visible.map((row) => [row.nom, row]));
    const category = state.category.toLowerCase();
    const brands = data.brands.filter((brand) => lookup.has(brand.nom)
      && (!state.evidence || (brand.additive_free || 'unverified') === state.evidence)
      && (!category || String(brand.categories).toLowerCase().includes(category)));
    body.replaceChildren(...brands.map((brand) => element('tr', {}, [
      element('th', { scope: 'row' }, brand.name),
      element('td', {}, element('a', { href: distilleryPath(lookup.get(brand.nom)) }, `NOM ${brand.nom} - ${lookup.get(brand.nom).name}`)),
      element('td', {}, brand.categories || 'Not documented'),
      element('td', {}, [element('strong', {}, evidenceLabel(brand)), element('p', {}, brand.additive_free_source || 'No evidence supplied.')]),
      element('td', {}, brand.nom_evidence || 'Current association not confirmed'),
      element('td', {}, sourceIds(brand.source_ids).map((id) => element('a', { href: `/tequila/sources#${id.toLowerCase()}` }, `${id} `))),
    ])));
    count.textContent = `${brands.length} associations. Records may be historical or unresolved; claims are not certifications.`;
    if (updateURL) writeFilters(state);
  };
  const controls = directoryControls(data, state, render);
  window.addEventListener('popstate', () => {
    Object.assign(state, readFilters());
    controls.sync();
    render(false);
  });
  block.replaceChildren(controls, count, element('div', {
    class: 'brand-index-scroll',
    tabindex: 0,
    role: 'region',
    'aria-label': 'Scrollable brand associations',
  }, table));
  render(false);
}

export default function decorate(block) {
  const paths = sourcePaths(block);
  onNear(block, () => renderBrands(block, paths));
}
