import { loadData, sourceIds } from './data.js';
import { element, rows, safeURL } from './ui.js';

export const defaultSources = {
  distilleries: '/data/distilleries.json',
  brands: '/data/brands.json',
  regions: '/data/regions.json',
  municipalities: '/data/do-municipalities.json',
  centroids: '/data/do-municipality-centroids.json',
  glossary: '/data/glossary.json',
};

export function sourcePaths(block) {
  const paths = { ...defaultSources };
  rows(block).forEach(([name, path]) => {
    if (Object.hasOwn(paths, name?.toLowerCase()) && /^\/data\/[a-z0-9-]+\.json$/.test(path)) {
      paths[name.toLowerCase()] = path;
    }
  });
  return paths;
}

export async function loadDirectory(paths = defaultSources, names = ['distilleries', 'brands']) {
  const entries = await Promise.all(names.map(async (name) => [name, await loadData(paths[name])]));
  return Object.fromEntries(entries);
}

export function evidenceLabel(brand) {
  if (brand.additive_free === 'third-party-verified') return 'Third-party verified';
  if (brand.additive_free === 'brand-claim') return 'Brand claim - not independently verified';
  return 'Unverified';
}

export function distilleryPath(row) {
  const authored = safeURL(row.page_path, true);
  return authored || `/tequila/distilleries/${row.nom}`;
}

export const filterNames = ['q', 'region', 'method', 'category', 'ownership', 'evidence', 'nom'];

export function readFilters(url = window.location.href) {
  const parameters = new URL(url).searchParams;
  return Object.fromEntries(filterNames.map((name) => [name, parameters.get(name)?.slice(0, 200) || '']));
}

export function writeFilters(state) {
  const url = new URL(window.location.href);
  filterNames.forEach((name) => {
    if (state[name]) url.searchParams.set(name, state[name]);
    else url.searchParams.delete(name);
  });
  window.history.replaceState(null, '', url);
}

function includes(value, query) {
  return String(value || '').toLocaleLowerCase().includes(String(query).toLocaleLowerCase());
}

export function filterDirectory(distilleries, brands, state = {}, review = false) {
  return distilleries.filter((distillery) => {
    if (!review && String(distillery.confidence).toLowerCase() === 'low') return false;
    if (state.nom && distillery.nom !== state.nom) return false;
    if (state.region && distillery.region !== state.region) return false;
    if (state.method && !includes(distillery.methods, state.method)) return false;
    if (state.ownership && distillery.ownership !== state.ownership) return false;
    const associated = brands.filter((brand) => brand.nom === distillery.nom);
    if ((state.category || state.evidence) && !associated.some((brand) => (
      (!state.category || includes(brand.categories, state.category))
      && (!state.evidence || (brand.additive_free || 'unverified') === state.evidence)
    ))) return false;
    return !state.q || includes([distillery.name, distillery.nom, distillery.municipality,
      distillery.state, ...associated.map((brand) => brand.name)].join(' '), state.q);
  });
}

export function directoryControls(data, state, change) {
  const root = element('form', { class: 'directory-controls', role: 'search', 'aria-label': 'Filter directory' });
  const fields = new Map();
  const values = {
    region: data.distilleries.map((row) => row.region),
    method: data.distilleries.flatMap((row) => String(row.methods || '').split(/[;|,]/)),
    category: data.brands.flatMap((row) => String(row.categories || '').split(/[;|,]/)),
    ownership: data.distilleries.map((row) => row.ownership),
    evidence: ['third-party-verified', 'brand-claim', 'unverified'],
  };
  const labels = {
    q: 'Search name, NOM or municipality',
    region: 'Region',
    method: 'Production method',
    category: 'Category',
    ownership: 'Ownership',
    evidence: 'Additive-free evidence',
  };
  Object.entries(labels).forEach(([name, text]) => {
    const id = `filter-${name}-${crypto.randomUUID()}`;
    const control = name === 'q' ? element('input', { type: 'search', id, name }) : element('select', { id, name });
    if (name !== 'q') {
      control.append(element('option', { value: '' }, 'All'));
      [...new Set(values[name].map((value) => String(value || '').trim()).filter(Boolean))]
        .sort().forEach((value) => control.append(element('option', { value }, value)));
    }
    control.value = state[name] || '';
    control.addEventListener(name === 'q' ? 'input' : 'change', () => {
      state[name] = control.value;
      state.nom = '';
      change();
    });
    fields.set(name, control);
    root.append(element('div', {}, [element('label', { for: id }, text), control]));
  });
  const reset = element('button', { type: 'reset' }, 'Reset filters');
  root.addEventListener('submit', (event) => event.preventDefault());
  root.addEventListener('reset', (event) => {
    event.preventDefault();
    filterNames.forEach((name) => { state[name] = ''; });
    fields.forEach((control) => { control.value = ''; });
    change();
  });
  root.append(reset);
  root.sync = () => fields.forEach((control, name) => { control.value = state[name] || ''; });
  return root;
}

export function distilleryContent(distillery, brands) {
  const content = element('article', { class: 'directory-detail' });
  content.append(element('h3', {}, distillery.name), element('p', {}, `NOM ${distillery.nom}`));
  const facts = element('dl');
  const labels = {
    municipality: 'Municipality',
    state: 'State',
    region: 'Region',
    ownership: 'Ownership',
    methods: 'Production methods',
    coordinate_precision: 'Coordinate precision',
    confidence: 'Confidence',
    last_verified: 'Last verified',
  };
  Object.entries(labels).forEach(([key, label]) => {
    facts.append(element('dt', {}, label), element('dd', {}, distillery[key] || 'Not documented'));
  });
  content.append(facts, element('p', {}, 'NOM associations may include historical or unresolved records. Municipality coordinates are approximate and are not confirmed plant entrances.'));
  if (distillery.history_summary) content.append(element('p', {}, distillery.history_summary));
  const list = element('ul');
  brands.filter((brand) => brand.nom === distillery.nom).forEach((brand) => {
    list.append(element('li', {}, [element('strong', {}, brand.name),
      element('p', {}, `${brand.categories || 'Category not documented'} | ${evidenceLabel(brand)}`),
      element('p', {}, brand.nom_evidence || 'Current NOM association is not independently confirmed.'),
      element('p', {}, brand.additive_free_source || 'No additive-free evidence supplied.'),
      element('p', {}, sourceIds(brand.source_ids).map((id) => `[${id}]`).join(''))]));
  });
  content.append(
    element('h4', {}, 'Brand / NOM associations'),
    list,
    element('p', {}, sourceIds(distillery.source_ids).map((id) => `[${id}]`).join('')),
    element('a', { href: distilleryPath(distillery) }, 'Distillery record'),
  );
  if (safeURL(distillery.url)) content.append(element('p', {}, element('a', { href: distillery.url }, 'Official website')));
  return content;
}
