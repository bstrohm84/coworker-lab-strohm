import { element, safeURL } from '../../scripts/ui.js';

export default function decorate(block) {
  const cells = [...(block.firstElementChild?.children || [])].slice(0, 2);
  const navigation = element('nav', { 'aria-label': 'Adjacent articles' });
  cells.forEach((cell, index) => {
    const link = cell.querySelector('a[href]');
    if (!link || !safeURL(link.href, true)) return;
    navigation.append(element('a', { href: link.href, rel: index ? 'next' : 'prev' }, [
      element('span', {}, index ? 'Next article' : 'Previous article'),
      element('strong', {}, link.textContent),
    ]));
  });
  block.replaceChildren(navigation);
}
