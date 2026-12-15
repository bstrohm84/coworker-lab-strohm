# Tequila Map

| Tequila Map | |
| --- | --- |
| distilleries | /data/distilleries.json |
| brands | /data/brands.json |
| municipalities | /data/do-municipalities.json |
| centroids | /data/do-municipality-centroids.json |

Rows optional; defaults shown. Loads near the viewport after page load. Lazy, self-hosted Leaflet 1.9.4 and Markercluster 1.5.3 are justified in scripts/vendor/README.md. OpenStreetMap attribution stays visible; use an approved tile service for production scale and disclose third-party tile requests in the privacy notice. Reduced-data mode, engine errors and tile failures use local schematic SVG points without tile requests.

Region, method, category, ownership, additive-free evidence, q and nom filters use the same records for markers and the accessible list. State is reflected in the URL and read on back/forward. Search selections highlight a NOM. Markers/clusters are keyboard focusable, and list buttons open equivalent record details. Records without coordinates remain in the list. Low-confidence records are hidden unless ?review=1. Brand claims are not certifications and historical/unresolved NOM associations stay labeled.

The current data explicitly has no region GeoJSON. Municipality centroids are displayed, not invented designation polygons; schematic locations are approximate, not plant entrances. Supply reviewed same-origin GeoJSON and an explicit schema before a polygon-layer extension. These are client rendering blocks, not substitutes for DA page/route publication.