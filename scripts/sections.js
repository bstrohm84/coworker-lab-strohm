const WALK_STYLES = new Set(['left', 'right', 'center', 'wide', 'mid', 'card', 'gap']);

export function parseDepth(value) {
  const depth = Number(String(value ?? '').trim());
  return Number.isFinite(depth) ? Math.min(2, Math.max(-2, depth)) : 0;
}

export function decorateSectionMetadata(main) {
  main.querySelectorAll(':scope > div').forEach((section) => {
    section.querySelectorAll(':scope > .section-metadata').forEach((metadata) => {
      [...metadata.children].forEach((row) => {
        const [label, cell] = row.children;
        if (!label || !cell) return;
        const key = label.textContent.trim().toLowerCase();
        const value = cell.textContent.trim();
        if (key === 'style') {
          value.toLowerCase().split(',').map((style) => style.trim()).forEach((style) => {
            if (/^[a-z][a-z0-9-]{0,63}$/.test(style)) section.classList.add(style);
          });
        } else if (key === 'walk' && value) {
          section.dataset.walk = value.slice(0, 160);
        } else if (key === 'depth') {
          section.dataset.depth = String(parseDepth(value));
        }
      });
      metadata.remove();
    });
  });
}

export function decorateWalkingSections(main) {
  main.querySelectorAll(':scope > .section').forEach((section) => {
    const walking = [...section.classList].some((style) => WALK_STYLES.has(style))
      || section.hasAttribute('data-walk') || section.hasAttribute('data-depth');
    if (!walking || section.querySelector(':scope > .walk-content')) return;
    section.classList.add('walk-stop');
    const content = document.createElement('div');
    content.className = 'walk-content';
    const surface = document.createElement('div');
    surface.className = 'walk-surface';
    surface.append(...section.children);
    content.append(surface);
    section.append(content);
    if (section.classList.contains('gap') && !content.textContent.trim()
      && !content.querySelector('img, video, audio, iframe, button, input')) {
      section.classList.add('walk-gap');
      section.setAttribute('aria-hidden', 'true');
    }
    if (!section.id && section.dataset.walk) {
      const slug = section.dataset.walk.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const base = `walk-${slug || 'stop'}`;
      let candidate = base;
      let suffix = 2;
      while (document.getElementById(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      section.id = candidate;
    }
  });
}
