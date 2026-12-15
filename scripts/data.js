const cache = new Map();
const required = {
  distilleries: ['nom', 'name'],
  brands: ['slug', 'nom', 'name'],
  regions: ['slug', 'name'],
  'do-municipalities': ['municipality', 'state'],
  'do-municipality-centroids': ['municipality', 'state'],
  glossary: ['term', 'definition'],
  timeline: ['id', 'title'],
  quiz: ['question', 'answer', 'option_a', 'option_b'],
  sources: ['id', 'citation'],
};

export function slug(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function sourceIds(value) {
  return [...new Set(String(value || '').match(/[A-Z]+-\d+/g) || [])];
}

export function coordinates(row) {
  if (!String(row.lat ?? '').trim() || !String(row.lng ?? '').trim()) return null;
  const lat = Number(row.lat);
  const lng = Number(row.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90
    && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

function normalize(row, sheet) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const cleaned = Object.fromEntries(Object.entries(row)
    .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
  if ((required[sheet] || []).some((key) => !String(cleaned[key] ?? '').trim())) return null;
  if (['distilleries', 'brands'].includes(sheet) && !/^\d{4}$/.test(cleaned.nom)) return null;
  return cleaned;
}

export function clearDataCache() {
  cache.clear();
}

export async function loadData(source, { fetcher = globalThis.fetch, pageSize = 500 } = {}) {
  if (!/^\/data\/[a-z0-9-]+\.json$/.test(source)) throw new Error('Unsupported data path');
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000) throw new Error('Invalid page size');
  if (cache.has(source)) return cache.get(source);
  const sheet = source.split('/').pop().replace('.json', '');
  const request = (async () => {
    const result = [];
    let offset = 0;
    let total = 1;
    while (offset < total) {
      const response = await fetcher(`${source}?limit=${pageSize}&offset=${offset}`, {
        credentials: 'same-origin',
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Data request failed');
      const payload = await response.json();
      if (!Array.isArray(payload.data) || !Number.isInteger(payload.total)
        || payload.total < 0 || payload.total > 100000 || payload.offset !== offset) {
        throw new Error('Unsupported sheet response');
      }
      total = payload.total;
      if (!payload.data.length && offset < total) throw new Error('Sheet paging did not advance');
      payload.data.forEach((row) => {
        const cleaned = normalize(row, sheet);
        if (cleaned) result.push(cleaned);
        // eslint-disable-next-line no-console
        else console.warn(`Skipped malformed row in ${sheet}`);
      });
      offset += payload.data.length;
    }
    return result;
  })();
  cache.set(source, request);
  try {
    return await request;
  } catch (error) {
    cache.delete(source);
    throw error;
  }
}
