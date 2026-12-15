import { getMotion, setMotion } from './motion.js';
import { parseDepth } from './sections.js';

export default function initParallax(main) {
  if (!main || main.dataset.walkInitialized) return;
  main.dataset.walkInitialized = 'true';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'walk-motion';
  button.title = 'Toggle walking motion';
  button.setAttribute('aria-label', 'Motion');
  button.addEventListener('click', () => setMotion(!getMotion()));
  const host = document.querySelector('header .nav-tools') || document.querySelector('body > header');
  host?.append(button);
  const progress = document.createElement('div');
  progress.className = 'walk-progress';
  progress.setAttribute('aria-hidden', 'true');
  const meter = document.createElement('div');
  meter.className = 'walk-meter';
  meter.setAttribute('aria-hidden', 'true');
  document.body.append(progress, meter);
  let sections = [];
  let frame = 0;
  let refreshNeeded = true;
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('walk-reveal-pending');
      entry.target.classList.add('walk-revealed');
      reveal.unobserve(entry.target);
    });
  }, { threshold: 0.12 }) : null;

  function update() {
    frame = 0;
    if (refreshNeeded) {
      sections = [...main.querySelectorAll('.walk-stop')];
      sections.forEach((section) => {
        const surface = section.querySelector(':scope > .walk-content > .walk-surface');
        if (!surface || !section.classList.contains('card') || !reveal) return;
        if (getMotion() && !surface.classList.contains('walk-revealed')) {
          surface.classList.add('walk-reveal-pending');
          reveal.observe(surface);
        } else {
          surface.classList.remove('walk-reveal-pending');
        }
      });
      refreshNeeded = false;
    }
    const distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / distance));
    progress.style.transform = `scaleX(${ratio})`;
    meter.textContent = `Rows walked: ${Math.floor((ratio * 70) / 2.2)}`;
    button.textContent = getMotion() ? 'Motion on' : 'Motion off';
    button.setAttribute('aria-pressed', String(getMotion()));
    sections.forEach((section) => {
      const content = section.querySelector(':scope > .walk-content');
      if (!content) return;
      if (!getMotion()) {
        content.style.transform = '';
        return;
      }
      const bounds = section.getBoundingClientRect();
      const offset = (bounds.top + bounds.height / 2 - window.innerHeight / 2) / window.innerHeight;
      content.style.transform = `translate3d(0,${offset * parseDepth(section.dataset.depth) * 70}px,0)`;
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('walk-motion-change', () => {
    refreshNeeded = true;
    schedule();
  });
  const mutations = new MutationObserver(() => {
    refreshNeeded = true;
    schedule();
  });
  mutations.observe(main, { childList: true, subtree: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(main);
  update();
}
