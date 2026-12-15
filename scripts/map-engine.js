import { loadCSS, loadScript } from './aem.js';
import { coordinates } from './data.js';
import { element } from './ui.js';
import { getMotion } from './motion.js';

let library;

async function loadLeaflet() {
  if (!library) {
    library = (async () => {
      const base = `${window.hlx?.codeBasePath || ''}/scripts/vendor`;
      await Promise.all([loadCSS(`${base}/leaflet/leaflet.css`),
        loadCSS(`${base}/markercluster/MarkerCluster.css`), loadScript(`${base}/leaflet/leaflet.js`)]);
      await loadScript(`${base}/markercluster/leaflet.markercluster.js`);
      if (!window.L?.markerClusterGroup) throw new Error('Map engine unavailable');
      return window.L;
    })().catch((error) => { library = null; throw error; });
  }
  return library;
}

export default async function createMapEngine(host, select, failure) {
  const leaflet = await loadLeaflet();
  const map = leaflet.map(host, {
    scrollWheelZoom: false,
    zoomAnimation: getMotion(),
    fadeAnimation: getMotion(),
    markerZoomAnimation: getMotion(),
  }).setView([21, -103], 6);
  const tiles = leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  });
  let errors = 0;
  const tileTimeout = window.setTimeout(failure, 8000);
  tiles.once('tileload', () => window.clearTimeout(tileTimeout));
  tiles.on('tileerror', () => { errors += 1; if (errors === 3) failure(); });
  tiles.addTo(map);
  const municipalities = leaflet.layerGroup().addTo(map);
  const cluster = leaflet.markerClusterGroup({
    animate: getMotion(),
    showCoverageOnHover: false,
    iconCreateFunction: (group) => leaflet.divIcon({
      className: 'tequila-map-cluster',
      html: element('span', {}, group.getChildCount()),
      iconSize: [40, 40],
    }),
  }).addTo(map);
  const resize = new ResizeObserver(() => map.invalidateSize());
  resize.observe(host);
  return {
    update(rows, centroids, selected) {
      cluster.clearLayers();
      municipalities.clearLayers();
      centroids.forEach((row) => {
        const point = coordinates(row);
        if (point) {
          leaflet.circleMarker(point, {
            radius: 3,
            color: '#7b4a32',
            weight: 1,
            fillOpacity: 0.3,
            interactive: false,
          }).addTo(municipalities);
        }
      });
      let active;
      rows.forEach((row) => {
        const point = coordinates(row);
        if (!point) return;
        const marker = leaflet.marker(point, {
          title: `${row.name}, NOM ${row.nom}`,
          alt: `${row.name}, NOM ${row.nom}`,
          keyboard: true,
          icon: leaflet.divIcon({ className: 'tequila-map-pin', html: '', iconSize: [18, 18] }),
        });
        marker.bindPopup(element('div', {}, [element('strong', {}, row.name), element('p', {}, `NOM ${row.nom}`)]));
        marker.on('click', () => select(row, false));
        cluster.addLayer(marker);
        if (row.nom === selected) active = marker;
      });
      const boundsOptions = { padding: [30, 30], maxZoom: 10, animate: false };
      if (cluster.getLayers().length) map.fitBounds(cluster.getBounds(), boundsOptions);
      if (active) cluster.zoomToShowLayer(active, () => active.openPopup());
    },
    destroy() { window.clearTimeout(tileTimeout); resize.disconnect(); map.remove(); },
  };
}
