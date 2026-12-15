import { distilleryContent, loadDirectory } from '../../scripts/directory.js';
import { element, message } from '../../scripts/ui.js';

export default async function decorate(block) {
  const metadata = document.querySelector('meta[name="nom"]')?.content;
  const path = window.location.pathname.match(/\/(\d{4})\/?$/)?.[1];
  const nom = metadata || path;
  if (!/^\d{4}$/.test(nom)) { message(block, 'No valid NOM was supplied for this record.'); return; }
  try {
    const { distilleries, brands } = await loadDirectory();
    const distillery = distilleries.find((row) => row.nom === nom);
    if (!distillery) { message(block, 'Distillery record not found.'); return; }
    block.replaceChildren(distilleryContent(distillery, brands), element(
      'p',
      {},
      element('a', { href: `/tequila/sources/methodology?nom=${nom}#corrections` }, 'Suggest a correction'),
    ));
  } catch { message(block); }
}
