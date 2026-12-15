import initAgeGate from '../../scripts/age-gate.js';

export default function decorate(block) {
  initAgeGate();
  block.replaceChildren();
  block.hidden = true;
}
