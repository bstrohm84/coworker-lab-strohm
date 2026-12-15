import { element } from './ui.js';
import readNavigationGroups from './navigation.js';

export function isArticlePath(pathname) {
  return /^\/tequila\/(?:history\/[^/]+|making-tequila\/[^/]+|additive-free\/[^/]+|traditions(?:\/[^/]+)?|regions(?:\/[^/]+)?|beyond-the-official-story|sources\/methodology|learn\/(?:tasting-guide|educator-kit))\/?$/.test(pathname);
}

export function decorateArticleSections(main, pathname = window.location.pathname) {
  if (!isArticlePath(pathname) || main.dataset.articleLayout || !main.querySelector('h1')) return;
  main.dataset.articleLayout = 'immersive';
  main.ownerDocument.body.classList.add('immersive-article');
  main.querySelectorAll('.table').forEach((table) => {
    const header = table.firstElementChild;
    const columns = [...(header?.children || [])].map(
      (cell) => cell.textContent.trim().toLowerCase(),
    );
    const expected = ['step', 'what happens', 'what the nom says', 'source'];
    if (JSON.stringify(columns) !== JSON.stringify(expected)) return;
    table.classList.replace('table', 'process-steps');
    header.remove();
  });
  let chapterIndex = 0;
  [...main.children].forEach((section) => {
    if (section.tagName !== 'DIV') return;
    if (section.hasAttribute('data-walk') || section.hasAttribute('data-depth')
      || section.matches('.left, .right, .center, .intro, .gap')) return;
    const groups = [];
    let group = [];
    [...section.childNodes].forEach((node) => {
      if (node.nodeType === 1 && node.matches('h1, h2') && group.some((child) => child.nodeType === 1)) {
        groups.push(group);
        group = [];
      }
      group.push(node);
    });
    if (group.some((node) => node.nodeType === 1 || node.textContent.trim())) groups.push(group);
    groups.forEach((nodes, index) => {
      const chapter = section.cloneNode(false);
      if (index) chapter.removeAttribute('id');
      chapter.append(...nodes);
      const heading = chapter.querySelector(':scope > h1, :scope > h2');
      if (heading) {
        const opening = heading.tagName === 'H1';
        chapter.classList.add(opening ? 'intro' : 'article-chapter', chapterIndex % 2 ? 'left' : 'right');
        chapter.dataset.walk = opening ? 'Opening' : heading.textContent.trim().slice(0, 160);
        chapter.dataset.depth = opening ? '0' : String(chapterIndex % 2 ? 1 : -1);
        if (!opening && chapter.querySelector('.table, .cards, .process-steps, .compare-toggle, .quiz')) {
          chapter.classList.add('wide');
        }
        if (!chapter.id) {
          let identifier = `article-chapter-${chapterIndex}`;
          while (main.ownerDocument.getElementById(identifier)) identifier += '-next';
          chapter.id = identifier;
        }
        chapterIndex += 1;
      }
      section.before(chapter);
    });
    section.remove();
  });
  const opening = main.querySelector(':scope > .intro');
  if (opening) {
    const leading = main.firstElementChild;
    const picture = leading !== opening && !leading.textContent.trim()
      ? leading.querySelector('picture, img') : null;
    if (picture) {
      picture.classList.add('article-hero-image');
      opening.prepend(picture);
      if (!leading.textContent.trim() && !leading.querySelector('img, video, audio, iframe')) leading.remove();
    }
    const minutes = Math.max(1, Math.ceil(main.textContent.trim().split(/\s+/).length / 200));
    opening.prepend(element('p', { class: 'article-eyebrow' }, 'The story of tequila'));
    opening.append(element('p', { class: 'article-meta' }, `About ${minutes} min read / ${Math.max(0, chapterIndex - 1)} chapters`));
    const next = main.querySelector(':scope > .article-chapter[id]');
    if (next) opening.append(element('a', { class: 'article-start', href: `#${next.id}` }, 'Walk into the story'));
  }
}

export function initArticleNavigation(main) {
  if (main.dataset.articleLayout !== 'immersive' || main.dataset.articleNavigation) return;
  const picture = main.querySelector('.intro .article-hero-image');
  if (picture) picture.closest('.intro').prepend(picture);
  const chapters = [...main.querySelectorAll(':scope > .section[data-walk][id]')];
  if (!chapters.length) return;
  main.dataset.articleNavigation = 'true';
  const pathname = window.location.pathname.replace(/\/$/, '');
  const groups = readNavigationGroups(document.querySelector('header #nav'));
  const group = groups.find((category) => category.items.some((item) => new URL(item.url).pathname.replace(/\/$/, '') === pathname));
  const breadcrumb = element('nav', { class: 'article-breadcrumb', 'aria-label': 'Breadcrumb' }, [
    element('a', { href: '/' }, 'Home'), element('span', { 'aria-hidden': 'true' }, '/'),
    element('span', {}, group?.label || 'Article'),
  ]);
  const state = element('p', { class: 'article-reading-state' });
  const picker = element(
    'select',
    { class: 'article-chapter-picker', 'aria-label': 'Jump to chapter' },
    chapters.map((chapter, index) => element('option', { value: chapter.id }, `${index}. ${chapter.dataset.walk}`)),
  );
  const links = chapters.map((chapter, index) => element('a', { href: `#${chapter.id}` }, [
    element('span', { class: 'article-chapter-number', 'aria-hidden': 'true' }, index),
    element('span', {}, chapter.dataset.walk),
  ]));
  const rail = element('nav', { class: 'article-rail', 'aria-label': 'Chapters on this page' }, [
    element('h2', {}, 'Chapters'), element('ol', {}, links.map((link) => element('li', {}, link))),
  ]);
  const pages = element('button', { type: 'button', 'aria-haspopup': 'dialog' }, 'All pages');
  const dialog = element('dialog', { class: 'article-index', 'aria-labelledby': 'article-index-title' });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    dialog.close();
  });
  const close = element('button', { type: 'button', class: 'article-index-close' }, 'Close');
  close.addEventListener('click', () => dialog.close());
  const filter = element('input', { id: 'article-page-filter', type: 'search', autocomplete: 'off' });
  const count = element('p', { class: 'article-index-count', role: 'status' });
  const categories = groups.map((category) => element('section', {}, [
    element('h3', {}, category.label),
    ...category.items.map((item) => element('a', {
      href: item.url,
      ...(new URL(item.url).pathname.replace(/\/$/, '') === pathname ? { 'aria-current': 'page' } : {}),
    }, item.label)),
  ]));
  filter.addEventListener('input', () => {
    const query = filter.value.trim().toLocaleLowerCase();
    let matches = 0;
    categories.forEach((category) => {
      const entries = [...category.querySelectorAll('a')];
      entries.forEach((link) => {
        link.hidden = !`${category.querySelector('h3').textContent} ${link.textContent}`.toLocaleLowerCase().includes(query);
        if (!link.hidden) matches += 1;
      });
      category.hidden = entries.every((link) => link.hidden);
    });
    count.textContent = `${matches} pages`;
  });
  dialog.append(
    close,
    element('h2', { id: 'article-index-title' }, 'Every page, one place'),
    element('a', { href: '/tequila/distilleries', class: 'article-index-map' }, 'Explore the distillery map'),
    element('label', { for: filter.id }, 'Find a page'),
    filter,
    count,
    element('div', { class: 'article-index-groups' }, categories),
  );
  pages.addEventListener('click', () => { dialog.showModal(); filter.focus(); });
  const bar = element('div', { class: 'article-bar' }, [
    breadcrumb, state, picker,
    element('a', { class: 'article-map-link', href: '/tequila/distilleries', 'aria-label': 'Distillery map' }, 'Map'),
    element('a', { href: '/tequila/search' }, 'Search'), pages,
  ]);
  main.before(element('div', { class: 'article-chrome' }, [bar, rail]));
  document.body.append(dialog);
  picker.addEventListener('change', () => {
    const target = chapters.find((chapter) => chapter.id === picker.value);
    if (!target) return;
    window.history.replaceState(null, '', `#${target.id}`);
    target.scrollIntoView({ block: 'start' });
    const heading = target.querySelector('h1, h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  });
  let frame = 0;
  const update = () => {
    frame = 0;
    let active = 0;
    chapters.forEach((chapter, index) => {
      if (chapter.getBoundingClientRect().top <= window.innerHeight * 0.45) active = index;
    });
    const distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.round(Math.min(1, Math.max(0, window.scrollY / distance)) * 100);
    picker.value = chapters[active].id;
    state.textContent = `${chapters[active].dataset.walk} / ${progress}%`;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      link.classList.toggle('article-chapter-done', index < active);
    });
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}
