import { element } from './ui.js';
import { isPreview } from './site-config.js';

export default function initDevTools() {
  if (!isPreview() || new URL(window.location.href).searchParams.get('dev') !== '1') return;
  const toggle = element('input', { type: 'checkbox' });
  const drawer = element('details', {}, element('summary', {}, 'Block inventory'));
  const list = element('ul');
  drawer.append(list);
  const render = () => {
    const blocks = [...document.querySelectorAll('main [data-block-name]')];
    list.replaceChildren(...blocks.map((block) => element('li', {}, `${block.dataset.blockName}: ${block.dataset.blockStatus || 'pending'}`)));
    blocks.forEach((block) => {
      block.classList.toggle('dev-block-visible', toggle.checked);
      block.dataset.devBlock = block.dataset.blockName;
    });
  };
  toggle.addEventListener('change', render);
  drawer.addEventListener('toggle', render);
  const root = element('aside', { class: 'dev-tools', 'aria-label': 'Development diagnostics' }, [
    element('label', {}, [toggle, ' Show blocks']), drawer,
  ]);
  document.body.append(root);
  render();
}
