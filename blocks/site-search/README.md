# Site Search

| Site Search | |
| --- | --- |
| distilleries | /data/distilleries.json |
| brands | /data/brands.json |
| municipalities | /data/do-municipalities.json |
| glossary | /data/glossary.json |

All rows optional; shown paths are defaults. Label rows with the exact dataset keys. Loads near the viewport after page load. Lazy self-hosted Fuse.js provides weighted fuzzy matches, grouped results and exact NOM priority. The combobox supports arrows, Enter and Escape. Full search route is /tequila/search?q=. NOM/brand selections target /tequila/explore/map?nom=; on a page containing a map they select that map directly. Build these routes in DA before publishing links. Data remains client-side and is never submitted to a search service. Brand/NOM records may not represent current associations.