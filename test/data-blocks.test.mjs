import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { clearDataCache } from '../scripts/data.js';
import glossary from '../blocks/glossary/glossary.js';
import sources from '../blocks/source-list/source-list.js';
import { renderTimeline } from '../blocks/timeline/timeline.js';
import { normalizeQuestion, renderQuiz } from '../blocks/quiz/quiz.js';
import buildQuizAutoBlock from '../scripts/quiz.js';

function setup(data) {
  const dom = new JSDOM('<main><div class="block"></div></main>', { url: 'https://example.com' });
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  clearDataCache();
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ data, total: data.length, offset: 0 }),
  });
  return { dom, block: document.querySelector('.block') };
}

test('glossary provides stable anchors and local search without HTML injection', async () => {
  const { dom, block } = setup([{ term: '[SAMPLE] Agave', definition: '<img src=x>', source_ids: 'L-001' }]);
  await glossary(block);
  assert.ok(block.querySelector('#sample-agave'));
  assert.equal(block.querySelector('img'), null);
  block.querySelector('input').value = 'absent';
  block.querySelector('input').dispatchEvent(new dom.window.Event('input'));
  assert.equal(block.querySelector('dt'), null);
  dom.window.close();
});

test('source list validates links and anchors citations', async () => {
  const { dom, block } = setup([{ id: 'L-001', citation: '[SAMPLE] Citation', url: 'javascript:alert(1)' }]);
  await sources(block);
  assert.ok(block.querySelector('#l-001'));
  assert.equal(block.querySelector('a'), null);
  dom.window.close();
});

test('timeline filters accounts without discarding evidence', async () => {
  const { dom, block } = setup([
    {
      id: 'T-001', title: '[SAMPLE] First', year_start: 1000, official_or_alt: 'official', source_ids: 'L-001',
    },
    {
      id: 'T-002', title: '[SAMPLE] Alternative', year_start: 1100, official_or_alt: 'alternative', source_ids: 'L-002',
    },
  ]);
  await renderTimeline(block, '/data/timeline.json');
  assert.equal(block.querySelectorAll('li').length, 2);
  block.querySelector('select').value = 'alternative';
  block.querySelector('select').dispatchEvent(new dom.window.Event('change'));
  assert.equal(block.querySelectorAll('li').length, 1);
  assert.match(block.textContent, /L-002/);
  dom.window.close();
});

test('quiz accepts sheet letters and authored indices with one scored response', async () => {
  assert.equal(normalizeQuestion({
    question: '?', option_a: 'A', option_b: 'B', answer: 'B',
  }).answer, 1);
  assert.equal(normalizeQuestion({ question: '?', options: ['A', 'B'], answer: 9 }), null);
  const { dom, block } = setup([]);
  await renderQuiz(block, '', [{
    question: '[SAMPLE] Question?', options: ['A', 'B'], answer: 0, explanation: 'Evidence [L-001]',
  }]);
  assert.equal(block.querySelector('button').disabled, true);
  block.querySelector('input').click();
  assert.equal(block.querySelector('button').disabled, false);
  assert.equal(block.querySelectorAll('input:disabled').length, 2);
  assert.match(block.textContent, /Correct/);
  block.querySelector('button').click();
  assert.match(block.textContent, /1 of 1 correct/);
  dom.window.close();
});

test('educator quiz becomes a sheet-backed block without exposing the answer key', async () => {
  const { dom, block } = setup([]);
  dom.reconfigure({ url: 'https://example.com/tequila/learn/educator-kit' });
  const main = document.querySelector('main');
  [
    ['h2', 'quiz', 'Quiz'], ['ol', '', 'Old questions'],
    ['h2', 'answer-key', 'Answer key'], ['ol', '', 'Old answers'],
    ['h2', 'keep-exploring', 'Keep exploring'],
  ].forEach(([tag, id, text]) => {
    const node = document.createElement(tag);
    node.id = id;
    node.textContent = text;
    block.append(node);
  });
  buildQuizAutoBlock(main);
  buildQuizAutoBlock(main);
  assert.equal(main.querySelectorAll('.quiz').length, 1);
  assert.equal(main.querySelector('.quiz').textContent, '/data/quiz.json');
  assert.equal(main.querySelector('#answer-key'), null);
  assert.ok(main.querySelector('#keep-exploring'));
  await renderQuiz(main.querySelector('.quiz'), '', [
    { question: 'First?', options: ['Correct', 'Wrong one', 'Wrong two', 'Wrong three'], answer: 0 },
    { question: 'Second?', options: ['Wrong one', 'Correct', 'Wrong two', 'Wrong three'], answer: 1 },
  ]);
  assert.equal(main.querySelectorAll('fieldset').length, 1);
  assert.equal(main.querySelectorAll('input[type="radio"]').length, 4);
  assert.equal(main.textContent.includes('Second?'), false);
  main.querySelector('input').click();
  main.querySelector('.quiz button').click();
  assert.match(main.querySelector('legend').textContent, /Second/);
  assert.equal(main.textContent.includes('First?'), false);
  main.querySelectorAll('input')[0].click();
  main.querySelector('.quiz button').click();
  assert.match(main.querySelector('.quiz').textContent, /1 of 2 correct/);
  main.querySelector('.quiz button').click();
  assert.match(main.querySelector('.quiz').textContent, /Question 1 of 2/);
  dom.window.close();
});
