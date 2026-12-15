export function safeURL(value, sameOrigin = false) {
  if (!String(value ?? '').trim()) return '';
  try {
    const base = globalThis.location?.href || 'https://example.com/';
    const url = new URL(value, base);
    if (url.username || url.password) return '';
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.origin === new URL(base).origin)) return '';
    if (sameOrigin && url.origin !== new URL(base).origin) return '';
    return url.href;
  } catch {
    return '';
  }
}

export function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attributes).forEach(([key, value]) => {
    if (value === false || value === null || value === undefined) return;
    if (key === 'href' || key === 'src') {
      const url = safeURL(value);
      if (url) node.setAttribute(key, url);
    } else if (!/^on/i.test(key) && key !== 'style') {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  });
  [children].flat().forEach((child) => {
    if (child !== null && child !== undefined) node.append(child.nodeType ? child : String(child));
  });
  return node;
}

export function rows(block) {
  return [...block.children].map((row) => [...row.children].map((cell) => cell.textContent.trim()));
}

export function dataPath(block, fallback) {
  return rows(block).flat().find((value) => /^\/data\/[a-z0-9-]+\.json$/.test(value)) || fallback;
}

export function message(block, text = 'Data is temporarily unavailable.') {
  block.replaceChildren(element('p', { role: 'status' }, text));
}

export function onNear(block, initialize) {
  const initializeSafely = () => Promise.resolve().then(initialize).catch(() => message(block));
  const idle = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(initializeSafely, { timeout: 1500 });
    else window.setTimeout(initializeSafely, 0);
  };
  const run = () => {
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle, { once: true });
  };
  if (!('IntersectionObserver' in window)) {
    run();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  }, { rootMargin: '300px' });
  observer.observe(block);
}

export function tabs(labels, render, { label = 'Accounts', vertical = false } = {}) {
  const root = element('div', { class: 'editor-tabs' });
  const list = element('div', {
    role: 'tablist',
    'aria-label': label,
    'aria-orientation': vertical ? 'vertical' : 'horizontal',
  });
  const panel = element('div', { role: 'tabpanel', tabindex: '0' });
  const identifier = `tabs-${crypto.randomUUID()}`;
  panel.id = `${identifier}-panel`;
  const buttons = labels.map((text, index) => {
    const button = element('button', {
      type: 'button',
      role: 'tab',
      id: `${identifier}-${index}`,
      'aria-controls': panel.id,
    }, text);
    button.addEventListener('click', () => root.select(index));
    button.addEventListener('keydown', (event) => {
      const forward = vertical ? 'ArrowDown' : 'ArrowRight';
      const backward = vertical ? 'ArrowUp' : 'ArrowLeft';
      let next = index;
      if (event.key === forward) next = (index + 1) % labels.length;
      else if (event.key === backward) next = (index + labels.length - 1) % labels.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = labels.length - 1;
      else return;
      event.preventDefault();
      root.select(next);
      buttons[next].focus();
    });
    return button;
  });
  root.select = (index) => {
    buttons.forEach((button, current) => {
      button.setAttribute('aria-selected', String(index === current));
      button.tabIndex = index === current ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', buttons[index].id);
    panel.replaceChildren(...[render(index)].flat());
    root.dataset.selected = index;
  };
  list.append(...buttons);
  root.append(list, panel);
  if (labels.length) root.select(0);
  return root;
}
