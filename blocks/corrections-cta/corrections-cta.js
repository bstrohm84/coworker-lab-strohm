import { element, safeURL } from '../../scripts/ui.js';
import { siteConfig } from '../../scripts/site-config.js';

export default function decorate(block) {
  const identifier = `correction-${crypto.randomUUID()}`;
  const reveal = element('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': identifier }, 'Suggest a correction');
  const form = element('form', { id: identifier, hidden: true });
  const status = element('p', { role: 'status' });
  const page = element('input', {
    id: `${identifier}-page`, name: 'page', type: 'text', readonly: true,
  });
  page.value = window.location.pathname;
  const details = element('textarea', {
    id: `${identifier}-details`, name: 'details', required: true, maxlength: 3000, rows: 5,
  });
  const source = element('input', {
    id: `${identifier}-source`, name: 'source', type: 'url', maxlength: 1000,
  });
  const endpoint = safeURL(siteConfig.correctionEndpoint, true);
  const submit = element('button', { type: 'submit', disabled: !endpoint }, 'Submit correction');
  const disclosure = element('p', {}, endpoint
    ? 'Include public sources only. Do not include personal or sensitive information.'
    : 'Submissions are not enabled. No information will be sent.');
  form.append(
    element('label', { for: page.id }, 'Page'),
    page,
    element('label', { for: details.id }, 'Correction and supporting evidence'),
    details,
    element('label', { for: source.id }, 'Public source URL (optional)'),
    source,
    disclosure,
    submit,
    status,
  );
  reveal.addEventListener('click', () => {
    form.hidden = !form.hidden;
    reveal.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) details.focus();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!endpoint || !form.reportValidity()) return;
    if (source.value && !safeURL(source.value)) { status.textContent = 'Provide a valid HTTPS source URL.'; return; }
    submit.disabled = true;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ page: page.value, details: details.value, source: source.value }),
      });
      if (!response.ok) throw new Error('Submission failed');
      status.textContent = 'Correction received for review.';
      details.value = '';
      source.value = '';
    } catch { status.textContent = 'Submission failed. Nothing has been confirmed as received.'; } finally { submit.disabled = false; }
  });
  block.replaceChildren(reveal, form);
}
