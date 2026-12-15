const STORAGE_KEY = 'tequila-motion';
let enabled = false;
let explicitChoice = false;
let initialized = false;

export function getMotion() {
  return enabled;
}

function updateMotion(value) {
  enabled = value === true;
  document.documentElement.dataset.motion = enabled ? 'on' : 'off';
  window.dispatchEvent(new CustomEvent('walk-motion-change', { detail: { enabled } }));
}

export function setMotion(value) {
  explicitChoice = true;
  updateMotion(value);
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    explicitChoice = true;
  }
}

export function initMotion() {
  if (initialized) return;
  initialized = true;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let saved;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }
  explicitChoice = saved === 'on' || saved === 'off';
  updateMotion(explicitChoice ? saved === 'on' : !preference.matches);
  preference.addEventListener('change', () => {
    if (!explicitChoice) updateMotion(!preference.matches);
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    explicitChoice = event.newValue === 'on' || event.newValue === 'off';
    updateMotion(explicitChoice ? event.newValue === 'on' : !preference.matches);
  });
}
