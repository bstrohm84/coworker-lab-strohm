import { coordinates } from '../../scripts/data.js';
import {
  directoryControls, distilleryContent, filterDirectory, loadDirectory,
  readFilters, sourcePaths, writeFilters,
} from '../../scripts/directory.js';
import { element, onNear } from '../../scripts/ui.js';

export function schematicMap(records, centroids, select) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 760 420');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'Schematic municipality locations, approximate coordinates');
  const points = [...records, ...centroids].map(coordinates).filter(Boolean);
  if (!points.length) return element('p', {}, 'No coordinates available for these records.');
  const latitudes = points.map((point) => point[0]);
  const longitudes = points.map((point) => point[1]);
  const minLatitude = Math.min(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const width = Math.max(...longitudes) - minLongitude || 1;
  const height = Math.max(...latitudes) - minLatitude || 1;
  const plot = (row, interactive) => {
    const point = coordinates(row);
    if (!point) return;
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', 30 + (((point[1] - minLongitude) / width) * 700));
    circle.setAttribute('cy', 390 - (((point[0] - minLatitude) / height) * 360));
    circle.setAttribute('r', interactive ? 7 : 3);
    circle.setAttribute('class', interactive ? 'tequila-map-location' : 'tequila-map-municipality');
    if (interactive) {
      circle.setAttribute('tabindex', '0');
      circle.setAttribute('role', 'button');
      circle.setAttribute('aria-label', `${row.name}, NOM ${row.nom}, approximate location`);
      circle.addEventListener('click', () => select(row));
      circle.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(row); }
      });
    } else circle.setAttribute('aria-hidden', 'true');
    svg.append(circle);
  };
  centroids.forEach((row) => plot(row, false));
  records.forEach((row) => plot(row, true));
  return svg;
}

export async function renderMap(block, paths, { engineFactory } = {}) {
  const data = await loadDirectory(paths, ['distilleries', 'brands', 'centroids', 'municipalities']);
  const state = readFilters();
  const review = new URL(window.location.href).searchParams.get('review') === '1';
  const reducedData = window.navigator.connection?.saveData
    || window.matchMedia?.('(prefers-reduced-data: reduce)').matches;
  const interactive = element('input', { type: 'checkbox', id: `map-mode-${crypto.randomUUID()}`, checked: !reducedData });
  const host = element('div', { class: 'tequila-map-canvas', 'aria-label': 'Distillery locations' });
  const count = element('p', { role: 'status' });
  const list = element('ul', { class: 'tequila-map-list', 'aria-label': 'Filtered distilleries' });
  const detail = element('div', { class: 'tequila-map-detail' });
  let visible = [];
  let engine;
  let generation = 0;
  const select = (row, focus = true) => {
    const content = distilleryContent(row, data.brands);
    content.querySelector('h3').tabIndex = -1;
    detail.replaceChildren(content);
    if (focus) content.querySelector('h3').focus();
  };
  const centroids = () => {
    if (!state.region) return data.centroids;
    const names = new Set(data.municipalities.filter((row) => row.region_slug === state.region)
      .map((row) => `${row.state}|${row.municipality}`));
    return data.centroids.filter((row) => names.has(`${row.state}|${row.municipality}`));
  };
  const paint = () => {
    if (engine) engine.update(visible, centroids(), state.nom);
    else host.replaceChildren(schematicMap(visible, centroids(), select));
  };
  const fallback = () => {
    interactive.checked = false;
    engine?.destroy();
    engine = null;
    paint();
  };
  const render = (updateURL = true) => {
    visible = filterDirectory(data.distilleries, data.brands, state, review);
    list.replaceChildren(...visible.map((row) => {
      const button = element('button', { type: 'button' }, `${row.name} - NOM ${row.nom}`);
      button.addEventListener('click', () => select(row));
      return element('li', {}, [button, element('span', {}, `${row.municipality || 'Municipality not documented'}, ${row.state || ''}`)]);
    }));
    count.textContent = `${visible.length} records; ${visible.filter((row) => !coordinates(row)).length} without mapped coordinates.`;
    detail.replaceChildren();
    paint();
    if (state.nom && visible[0]) select(visible[0], false);
    if (updateURL) writeFilters(state);
  };
  const controls = directoryControls(data, state, render);
  const mode = async () => {
    generation += 1;
    const current = generation;
    engine?.destroy();
    engine = null;
    paint();
    if (!interactive.checked) return;
    try {
      const factory = engineFactory || (await import('../../scripts/map-engine.js')).default;
      host.replaceChildren();
      const loaded = await factory(host, select, fallback);
      if (current !== generation || !interactive.checked) { loaded.destroy(); return; }
      engine = loaded;
      paint();
    } catch { fallback(); }
  };
  interactive.addEventListener('change', mode);
  window.addEventListener('popstate', () => {
    Object.assign(state, readFilters()); controls.sync(); render(false);
  });
  window.addEventListener('tequila-select-nom', (event) => {
    const nom = String(event.detail?.nom || '');
    if (!/^\d{4}$/.test(nom)) return;
    Object.keys(state).forEach((key) => { state[key] = ''; });
    state.nom = nom;
    controls.sync(); render();
  });
  block.replaceChildren(
    controls,
    element('label', { class: 'tequila-map-mode' }, [interactive, ' Interactive map']),
    host,
    element('p', { class: 'tequila-map-caveat' }, 'Municipality locations are approximate, not confirmed plant entrances or designation boundaries. Brown points show documented municipality centroids.'),
    count,
    detail,
    list,
  );
  render(false);
  await mode();
}

export default function decorate(block) {
  const paths = sourcePaths(block);
  onNear(block, () => renderMap(block, paths));
}
