import { element, rows } from '../../scripts/ui.js';
import { getMotion } from '../../scripts/motion.js';
import { sourceIds } from '../../scripts/data.js';

export default function decorate(block) {
  const counters = [];
  const authored = rows(block).filter((row) => row.length >= 3);
  const facts = authored.map(([number, suffix, label, sources]) => {
    const output = element('span', { class: 'key-facts-value' }, `${number}${suffix}`);
    const value = Number(number.replace(/,/g, ''));
    if (Number.isFinite(value)) counters.push({ output, value, suffix });
    return element('div', {}, [element('dt', {}, [output, element('span', { class: 'key-facts-label' }, label)]),
      element('dd', {}, sourceIds(sources).map((id) => `[${id}]`).join(''))]);
  });
  block.replaceChildren(element('dl', {}, facts));
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    if (!getMotion()) return;
    const start = performance.now();
    const frame = (now) => {
      const progress = getMotion() ? Math.min(1, (now - start) / 850) : 1;
      counters.forEach(({ output, value, suffix }) => {
        output.textContent = `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value * progress)}${suffix}`;
      });
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, { threshold: 0.3 });
  observer.observe(block);
}
