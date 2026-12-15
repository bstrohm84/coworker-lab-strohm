export function buildSearchIndex(data) {
  const result = [];
  (data.distilleries || []).forEach((row) => {
    const url = `/tequila/explore/map?nom=${encodeURIComponent(row.nom)}`;
    result.push({
      type: 'Distilleries', name: row.name, nom: row.nom, detail: row.municipality, url,
    });
    result.push({
      type: 'NOM', name: `NOM ${row.nom}`, nom: row.nom, detail: row.name, url,
    });
  });
  (data.brands || []).forEach((row) => result.push({
    type: 'Brands',
    name: row.name,
    nom: row.nom,
    detail: 'Brand / NOM association; current status may be unresolved',
    url: `/tequila/explore/map?nom=${encodeURIComponent(row.nom)}`,
  }));
  (data.municipalities || []).forEach((row) => result.push({
    type: 'Municipalities',
    name: row.municipality,
    detail: row.state,
    url: `/tequila/explore/map?q=${encodeURIComponent(row.municipality)}`,
  }));
  (data.glossary || []).forEach((row) => {
    const anchor = String(row.term).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    result.push({
      type: 'Glossary',
      name: row.term,
      detail: row.definition,
      url: `/tequila/learn/glossary#${anchor}`,
    });
  });
  return result;
}

export function createSearchEngine(records, Fuse) {
  const engine = new Fuse(records, {
    threshold: 0.35,
    ignoreLocation: true,
    includeScore: true,
    keys: [{ name: 'name', weight: 0.65 }, { name: 'nom', weight: 0.3 }, { name: 'detail', weight: 0.05 }],
  });
  return (value) => {
    const query = value.trim().slice(0, 200);
    if (query.length < 2) return [];
    return engine.search(query, { limit: 30 }).sort((first, second) => {
      const priority = (match) => (match.item.nom === query && match.item.type === 'NOM' ? -1 : match.score);
      return priority(first) - priority(second);
    }).slice(0, 20).map((match) => match.item);
  };
}
