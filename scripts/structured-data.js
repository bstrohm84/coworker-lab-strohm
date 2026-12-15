import { element, safeURL } from './ui.js';

function metadata(name) {
  return document.querySelector(`meta[name="${name}"]`)?.content?.trim() || '';
}

export function buildStructuredData() {
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const url = safeURL(canonical || window.location.href.split(/[?#]/)[0]);
  const title = document.querySelector('main h1')?.textContent || document.title;
  const schemas = [];
  const published = metadata('publication-date');
  const modified = metadata('modified-date');
  const datePattern = /^\d{4}-\d{2}-\d{2}(?:T[\d:.+-]+Z?)?$/;
  if (metadata('template') === 'article' || metadata('article') === 'true') {
    const article = {
      '@type': 'Article',
      headline: title,
      mainEntityOfPage: url,
      description: metadata('description'),
    };
    if (datePattern.test(published)) article.datePublished = published;
    if (datePattern.test(modified)) article.dateModified = modified;
    if (metadata('author')) article.author = { '@type': 'Person', name: metadata('author') };
    schemas.push(article);
  }
  const parts = new URL(url).pathname.split('/').filter(Boolean);
  if (parts.length) {
    const labels = metadata('breadcrumb-labels').split('|').map((label) => label.trim());
    schemas.push({
      '@type': 'BreadcrumbList',
      itemListElement: parts.map((part, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: labels[index] || part.replace(/-/g, ' '),
        item: new URL(index === 0 && part === 'tequila' ? '/'
          : `/${parts.slice(0, index + 1).join('/')}`, url).href,
      })),
    });
  }
  return schemas;
}

export default function initStructuredData() {
  if (document.getElementById('tequila-structured-data')) return;
  const graph = buildStructuredData();
  if (!graph.length) return;
  const script = element('script', { id: 'tequila-structured-data', type: 'application/ld+json' });
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  document.head.append(script);
}
