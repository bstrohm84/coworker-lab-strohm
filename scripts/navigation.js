import { safeURL } from './ui.js';

export default function readNavigationGroups(nav) {
  if (!nav) return [];
  return [...nav.querySelectorAll('.nav-sections .default-content-wrapper > ul > li')].map((group) => {
    const list = group.querySelector(':scope > ul');
    const label = [...group.children].find((child) => child !== list)?.textContent.trim()
      || [...group.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
    const items = [...(list?.querySelectorAll('a[href]') || [])].map((link) => ({
      label: link.textContent.trim(), url: safeURL(link.getAttribute('href'), true),
    })).filter((item) => item.label && item.url);
    return { label, items };
  }).filter((group) => group.label && group.items.length);
}
