import { loadData, sourceIds } from '../../scripts/data.js';
import {
  dataPath, element, onNear, rows,
} from '../../scripts/ui.js';

export function normalizeQuestion(row) {
  const options = row.options || [row.option_a, row.option_b, row.option_c, row.option_d];
  const answer = /^[A-D]$/i.test(String(row.answer))
    ? String(row.answer).toUpperCase().charCodeAt(0) - 65 : Number(row.answer);
  if (!row.question || !Number.isInteger(answer) || answer < 0 || answer > 3
    || !options[answer] || options.filter(Boolean).length < 2) return null;
  return { ...row, options, answer };
}

export async function renderQuiz(block, source, authored = []) {
  const data = authored.length ? authored : await loadData(source);
  const questions = data.map(normalizeQuestion).filter(Boolean);
  let index = 0;
  let score = 0;
  const render = () => {
    if (index >= questions.length) {
      const restart = element('button', { type: 'button' }, 'Try again');
      restart.addEventListener('click', () => { index = 0; score = 0; render(); });
      block.replaceChildren(
        element('h3', { tabindex: -1 }, 'Quiz complete'),
        element('p', { role: 'status' }, `${score} of ${questions.length} correct`),
        restart,
      );
      return;
    }
    const current = questions[index];
    const group = `quiz-${crypto.randomUUID()}`;
    const fieldset = element('fieldset', {}, element('legend', {}, current.question));
    const feedback = element('div', { class: 'quiz-feedback', role: 'status', tabindex: -1 });
    const next = element('button', { type: 'button', disabled: true }, index + 1 === questions.length ? 'See results' : 'Next question');
    current.options.forEach((option, choice) => {
      if (!option) return;
      const input = element('input', { type: 'radio', name: group, value: choice });
      const label = element('label', {}, [input, element('span', {}, option)]);
      input.addEventListener('change', () => {
        if (choice === current.answer) score += 1;
        fieldset.querySelectorAll('input').forEach((radio) => { radio.disabled = true; });
        const evidence = sourceIds(`${current.explanation || ''} ${current.source_ids || ''}`)
          .map((id) => `[${id}]`).join('');
        feedback.replaceChildren(
          element('strong', {}, choice === current.answer ? 'Correct.' : `Answer: ${current.options[current.answer]}`),
          element('p', {}, current.explanation || 'No explanation supplied.'),
          element('p', {}, evidence),
        );
        next.disabled = false;
        feedback.focus();
      });
      fieldset.append(label);
    });
    next.addEventListener('click', () => {
      index += 1;
      render();
      block.querySelector('legend, h3')?.focus();
    });
    fieldset.querySelector('legend').tabIndex = -1;
    block.replaceChildren(element('p', {}, `Question ${index + 1} of ${questions.length}`), fieldset, feedback, next);
  };
  render();
}

export default function decorate(block) {
  const source = dataPath(block, '/data/quiz.json');
  const authoredRows = rows(block).filter((row) => row.length >= 3);
  const authored = authoredRows.map(([question, options, answer, explanation, sources]) => ({
    question, options: options.split('|').map((option) => option.trim()), answer, explanation, source_ids: sources,
  }));
  onNear(block, () => renderQuiz(block, source, authored));
}
