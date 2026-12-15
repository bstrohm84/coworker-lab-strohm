import { element } from './ui.js';

export default function buildQuizAutoBlock(main) {
  if (!/^\/tequila\/learn\/educator-kit\/?$/.test(window.location.pathname)
    || main.querySelector('.quiz')) return;
  const heading = main.querySelector('h2#quiz');
  const questions = heading?.nextElementSibling;
  const answerKey = questions?.nextElementSibling;
  const answers = answerKey?.nextElementSibling;
  if (questions?.tagName !== 'OL' || answerKey?.id !== 'answer-key'
    || answers?.tagName !== 'OL') return;
  const block = element(
    'div',
    { class: 'quiz' },
    element('div', {}, element('div', {}, '/data/quiz.json')),
  );
  questions.replaceWith(block);
  answerKey.remove();
  answers.remove();
}
