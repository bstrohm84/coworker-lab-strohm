import { element } from '../../scripts/ui.js';

export default function decorate(block) {
  const main = block.closest('main');
  if (!main) return;
  const navigation = element('nav', { 'aria-label': 'Chapters on this page' });
  block.replaceChildren(navigation);
  let signature = '';
  let observer;
  const refresh = () => {
    const sections = [...main.querySelectorAll('.section[data-walk][id]')];
    const next = sections.map((section) => `${section.id}:${section.dataset.walk}`).join('|');
    if (signature === next) return;
    signature = next;
    observer?.disconnect();
    navigation.replaceChildren(...sections.map((section) => element('a', { href: `#${section.id}` }, section.dataset.walk)));
    const links = [...navigation.children];
    if (links[0]) links[0].setAttribute('aria-current', 'location');
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (!visible) return;
      links.forEach((link) => {
        if (link.hash === `#${visible.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-15% 0px -55% 0px' });
    sections.forEach((section) => observer.observe(section));
  };
  new MutationObserver(refresh).observe(main, { childList: true, subtree: true });
  refresh();
}
