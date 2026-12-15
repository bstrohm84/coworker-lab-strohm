import { element, rows } from '../../scripts/ui.js';

export default function decorate(block) {
  const questions = rows(block).filter((row) => row[0] && row[1]);
  block.replaceChildren(...questions.map(([question, answer]) => element('details', {}, [
    element('summary', {}, question), element('p', {}, answer),
  ])));
  if (!questions.length) return;
  const schema = element('script', { type: 'application/ld+json' });
  schema.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }).replace(/</g, '\\u003c');
  block.append(schema);
}
