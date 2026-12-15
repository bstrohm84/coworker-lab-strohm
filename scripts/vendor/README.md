# Lazy Browser Dependencies

Approved build choice for the tequila map and search:

- Leaflet 1.9.4: established accessible DOM-based geographic rendering without a WebGL requirement. Loaded only when a map approaches the viewport, after page load. Its CSS and distribution images are self-hosted.
- Leaflet.markercluster 1.5.3: proven spatial clustering rather than a custom clustering algorithm. Loaded after Leaflet; keyboard-focusable clusters and markers remain enabled.
- Fuse.js 7.1.0 basic distribution: established fuzzy search with weighted fields and deterministic exact-NOM priority. Loaded only for a search block near the viewport, after page load.

Packages are devDependencies only. Distribution files are copied unchanged from node_modules, with their original licenses. No CDN script execution or runtime package installation. The interactive map uses OpenStreetMap raster tiles with visible attribution; tile requests disclose client IP addresses to the tile provider. Reduced-data mode uses local SVG points and the equivalent list instead, with no tile requests. Replace the tile service with an approved provider before traffic exceeds OpenStreetMap tile policy limits.

Updates: install the pinned devDependency version, copy the same distribution files and license, rerun lint, data/search tests, and browser map/search checks. Never edit the library distributions by hand.