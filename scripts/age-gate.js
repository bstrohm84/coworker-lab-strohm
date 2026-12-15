import { element } from './ui.js';
import { isPreview, siteConfig } from './site-config.js';

const storageKey = 'tequila-age-confirmed-v1';

export default function initAgeGate() {
  if (document.querySelector('.age-notice')) return;
  const notice = element(
    'aside',
    { class: 'age-notice', 'aria-label': 'Legal drinking age notice' },
    isPreview() ? 'Preview environment. For people of legal drinking age only.' : 'For people of legal drinking age only. Please drink responsibly.',
  );
  const main = document.querySelector('body > main');
  if (main) main.before(notice);
  else document.body.prepend(notice);
  if (isPreview() || !siteConfig.productionAgeGate) return;
  try { if (window.sessionStorage.getItem(storageKey) === 'yes') return; } catch { /* Storage is optional. */ }
  const identifier = `age-gate-${crypto.randomUUID()}`;
  const dialog = element('dialog', { class: 'age-dialog', 'aria-labelledby': identifier });
  const confirmation = element('input', { type: 'checkbox', id: `${identifier}-confirm` });
  const enter = element('button', { type: 'button', disabled: true }, 'Enter');
  confirmation.addEventListener('change', () => { enter.disabled = !confirmation.checked; });
  enter.addEventListener('click', () => {
    if (!confirmation.checked) return;
    try { window.sessionStorage.setItem(storageKey, 'yes'); } catch { /* Storage is optional. */ }
    dialog.close();
    dialog.remove();
  });
  dialog.addEventListener('cancel', (event) => event.preventDefault());
  dialog.append(
    element('h2', { id: identifier }, 'The Story of Tequila'),
    element('p', {}, 'Please confirm that you are of legal drinking age in your location.'),
    element('label', {}, [confirmation, ' I am of legal drinking age where I live.']),
    element('div', { class: 'age-dialog-actions' }, [enter,
      element('a', { href: siteConfig.exitURL }, 'Leave this site')]),
  );
  document.body.append(dialog);
  dialog.showModal();
}
