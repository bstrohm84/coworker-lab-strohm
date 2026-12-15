const locations = [
  ['1068', '20.81389', '-102.76389'],
  ['1102', '20.88278', '-103.83667'],
  ['1103', '20.81389', '-102.76389'],
  ['1107', '20.533', '-102.5'],
  ['1108', '20.88278', '-103.83667'],
];

export const distilleries = locations.map(([nom, lat, lng], index) => ({
  nom,
  lat,
  lng,
  name: `[SAMPLE] Distillery ${index + 1}`,
  municipality: '[SAMPLE] Municipality',
  state: '[SAMPLE] State',
  region: '[SAMPLE] Region',
  coordinate_precision: 'municipality',
  confidence: index === 4 ? 'low' : 'high',
  ownership: '[SAMPLE] Ownership',
  methods: '[SAMPLE] Method',
  notes: 'Fixture only. Existing NOM identifiers and municipality coordinates do not assert these sample names or practices.',
}));

export const brands = Array.from({ length: 12 }, (_, index) => ({
  slug: `sample-brand-${index + 1}`,
  name: `[SAMPLE] Brand ${index + 1}`,
  nom: locations[index % locations.length][0],
  categories: '[SAMPLE] Category',
  additive_free: ['unverified', 'brand-claim', 'third-party-verified'][index % 3],
  additive_free_source: '[SAMPLE] Evidence fixture, not a real certification.',
  nom_evidence: '[SAMPLE] Association fixture, not a current real-world assertion.',
}));

export const timeline = Array.from({ length: 20 }, (_, index) => ({
  id: `SAMPLE-${index + 1}`,
  title: `[SAMPLE] Event ${index + 1}`,
  year_start: 1900 + index,
  official_or_alt: ['official', 'alternative', 'disputed'][index % 3],
  summary: '[SAMPLE] Fictional event for layout testing, not tequila history.',
}));

export const fixtures = { distilleries, brands, timeline };
