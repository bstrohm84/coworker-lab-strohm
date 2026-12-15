import { getMotion, setMotion } from './motion.js';

export { setMotion };

const DISTANCE = 70;
const SPACING = 2.2;
const SKY_KEYS = [
  { top: [93, 127, 168], bottom: [242, 180, 140], haze: [240, 205, 176] },
  { top: [63, 134, 200], bottom: [191, 224, 240], haze: [214, 233, 241] },
  { top: [68, 98, 154], bottom: [242, 178, 92], haze: [240, 201, 138] },
];
let instance;

function randomGenerator(initialSeed) {
  let seed = initialSeed;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223 + 4294967296) % 4294967296;
    return seed / 4294967296;
  };
}

function mix(first, second, ratio) {
  return first.map((channel, index) => channel + (second[index] - channel) * ratio);
}

function color(channels, alpha = 1) {
  return `rgba(${channels.map(Math.round).join(',')},${alpha})`;
}

function makeSprite(seed, fog) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 260;
  const context = canvas.getContext('2d');
  const random = randomGenerator(seed);
  const baseX = 160;
  const baseY = 238;
  context.fillStyle = 'rgba(40,20,10,.28)';
  context.beginPath();
  context.ellipse(baseX, baseY + 4, 90, 12, 0, 0, Math.PI * 2);
  context.fill();
  const leaves = Array.from({ length: 32 }, (_, index) => {
    const angle = (index / 31 - 0.5) * 2.55 + (random() - 0.5) * 0.16;
    return {
      angle,
      length: (Math.abs(angle) > 0.95 ? 120 : 150) + random() * 48 - Math.abs(angle) * 10,
      width: 13 + random() * 9,
      shade: random(),
    };
  }).sort((first, second) => Math.abs(second.angle) - Math.abs(first.angle));
  leaves.forEach((leaf) => {
    const directionX = Math.sin(leaf.angle);
    const directionY = -Math.cos(leaf.angle);
    const tipX = baseX + directionX * leaf.length;
    const tipY = baseY + directionY * leaf.length * 0.92;
    const controlX = baseX + directionX * leaf.length * 0.5;
    const controlY = baseY + directionY * leaf.length * 0.5 - leaf.length * 0.16;
    const normalX = Math.cos(leaf.angle);
    const normalY = Math.sin(leaf.angle);
    context.beginPath();
    context.moveTo(baseX - normalX * (leaf.width / 2), baseY - normalY * (leaf.width / 2));
    context.quadraticCurveTo(
      controlX - normalX * leaf.width * 0.62,
      controlY - normalY * leaf.width * 0.62,
      tipX,
      tipY,
    );
    context.quadraticCurveTo(
      controlX + normalX * leaf.width * 0.62,
      controlY + normalY * leaf.width * 0.62,
      baseX + normalX * (leaf.width / 2),
      baseY + normalY * (leaf.width / 2),
    );
    context.closePath();
    const gradient = context.createLinearGradient(baseX, baseY, tipX, tipY);
    gradient.addColorStop(0, color(mix([39, 74, 84], [58, 99, 112], leaf.shade * 0.12)));
    gradient.addColorStop(0.55, color(mix([95, 138, 151], [127, 166, 179], leaf.shade * 0.12)));
    gradient.addColorStop(1, '#b5ccd0');
    context.fillStyle = gradient;
    context.fill();
    context.strokeStyle = 'rgba(28,58,68,.55)';
    context.lineWidth = 1;
    context.stroke();
    context.strokeStyle = 'rgba(91,58,42,.9)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(tipX - directionX * 5, tipY - directionY * 5);
    context.lineTo(tipX, tipY);
    context.stroke();
  });
  if (fog) {
    context.globalCompositeOperation = 'source-atop';
    context.fillStyle = `rgba(205,220,230,${fog})`;
    context.fillRect(0, 0, 320, 260);
  }
  return canvas;
}

export function initField({ reducedMotion = !getMotion() } = {}) {
  if (instance) return instance;
  const canvas = document.createElement('canvas');
  canvas.className = 'field-bg';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');
  if (!context) return null;
  document.body.prepend(canvas);
  const sprites = Array.from({ length: 3 }, (_, variant) => [0, 0.32, 0.6]
    .map((fog) => makeSprite(11 + variant * 17, fog)));
  const random = randomGenerator(2026);
  const plants = [];
  for (let row = 0; row < Math.ceil((DISTANCE + 48) / SPACING); row += 1) {
    for (let column = 0; column < 7; column += 1) {
      [-1, 1].forEach((side) => {
        plants.push({
          horizontal: side * (2.05 + column * 2.15) + (random() - 0.5) * 0.5,
          distance: row * SPACING + (column % 2) * SPACING * 0.5 + (random() - 0.5) * 0.5,
          variant: Math.floor(random() * 3),
          scale: 0.85 + random() * 0.35,
          phase: random() * Math.PI * 2,
        });
      });
    }
  }
  plants.sort((first, second) => second.distance - first.distance);
  const dust = Array.from({ length: 32 }, () => ({
    horizontal: random(),
    vertical: random(),
    radius: 0.6 + random() * 1.8,
    speed: 0.2 + random(),
  }));
  const moods = { dawn: 0, day: 0.5, golden: 1 };
  const mood = document.querySelector('meta[name="field-mood"]')?.content.trim().toLowerCase();
  let width = 0;
  let height = 0;
  let motion = !reducedMotion;
  let progress = 0;
  let target = 0;
  let lateral = 0;
  let targetLateral = 0;
  let frame = 0;
  let slowFrames = 0;
  let densityStep = 1;
  let sway = true;

  function ridge(base, amplitude, seed, fill, parallax, peak = false) {
    const offset = parallax * progress * width * 0.6 + lateral * parallax * 40;
    context.beginPath();
    context.moveTo(0, height);
    for (let horizontal = 0; horizontal <= width + 8; horizontal += 8) {
      const angle = ((horizontal + offset) / width) * Math.PI * 2;
      let vertical = base - amplitude * (0.5 + 0.28 * Math.sin(angle * 1.3 + seed)
        + 0.18 * Math.sin(angle * 3.1 + seed * 2) + 0.1 * Math.sin(angle * 7.3 + seed * 3));
      if (peak) {
        const distance = (horizontal - 0.32 * width + offset * 0.25) / (0.16 * width);
        vertical -= height * 0.17 * Math.exp(-(Math.abs(distance) ** 1.5));
      }
      context.lineTo(horizontal, vertical);
    }
    context.lineTo(width, height);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  }

  function draw(time) {
    const skyProgress = Object.hasOwn(moods, mood) ? moods[mood] : progress;
    const first = SKY_KEYS[skyProgress < 0.5 ? 0 : 1];
    const second = SKY_KEYS[skyProgress < 0.5 ? 1 : 2];
    const ratio = skyProgress < 0.5 ? skyProgress * 2 : (skyProgress - 0.5) * 2;
    const haze = mix(first.haze, second.haze, ratio);
    const horizon = height * 0.4;
    const focalLength = height * 0.95;
    const cameraDistance = progress * DISTANCE;
    const cameraX = lateral * 0.55;
    const cameraHeight = 1.5 + (motion ? Math.sin(cameraDistance * 3.4) * 0.035 : 0);
    const sky = context.createLinearGradient(0, 0, 0, horizon + 10);
    sky.addColorStop(0, color(mix(first.top, second.top, ratio)));
    sky.addColorStop(1, color(mix(first.bottom, second.bottom, ratio)));
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);
    const sunX = width * (0.18 + 0.64 * skyProgress);
    const sunY = horizon - Math.sin(Math.PI * skyProgress) * height * 0.3 + height * 0.02;
    const sun = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, height * 0.35);
    sun.addColorStop(0, 'rgba(255,244,214,.95)');
    sun.addColorStop(0.12, 'rgba(255,230,170,.55)');
    sun.addColorStop(1, 'rgba(255,230,170,0)');
    context.fillStyle = sun;
    context.fillRect(0, 0, width, horizon + 10);
    for (let cloud = 0; cloud < 6; cloud += 1) {
      const horizontal = (((cloud * 0.23 + time * 0.004 + progress * 0.15) % 1.3) - 0.15) * width;
      const vertical = height * (0.08 + (cloud % 3) * 0.075);
      const radius = width * (0.12 + (cloud % 3) * 0.04);
      const gradient = context.createRadialGradient(
        horizontal,
        vertical,
        0,
        horizontal,
        vertical,
        radius,
      );
      gradient.addColorStop(0, 'rgba(255,255,255,.55)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      context.fillStyle = gradient;
      context.save();
      context.translate(horizontal, vertical);
      context.scale(1, 0.28);
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    ridge(horizon + 4, height * 0.12, 1.1, color(mix([138, 163, 181], haze, 0.4)), 0.25);
    ridge(horizon + 6, height * 0.16, 2.3, color(mix([109, 139, 154], haze, 0.25)), 0.45, true);
    ridge(horizon + 8, height * 0.07, 4.7, color(mix([79, 112, 128], haze, 0.12)), 0.8);
    const ground = context.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, color(mix([160, 116, 86], haze, 0.35)));
    ground.addColorStop(0.35, '#7b4a32');
    ground.addColorStop(1, '#4f2c1e');
    context.fillStyle = ground;
    context.fillRect(0, horizon, width, height - horizon);
    const perspective = (height - horizon) / cameraHeight;
    const path = context.createLinearGradient(0, horizon, 0, height);
    path.addColorStop(0, 'rgba(220,190,150,0)');
    path.addColorStop(0.4, 'rgba(200,160,120,.35)');
    path.addColorStop(1, 'rgba(214,176,134,.55)');
    context.fillStyle = path;
    context.beginPath();
    context.moveTo(width / 2, horizon);
    context.lineTo(width / 2 + (-1.6 - cameraX) * perspective, height);
    context.lineTo(width / 2 + (1.6 - cameraX) * perspective, height);
    context.closePath();
    context.fill();
    context.strokeStyle = 'rgba(40,20,10,.16)';
    context.lineWidth = 1;
    for (let column = 0; column < 7; column += 1) {
      for (let side = -1; side <= 1; side += 2) {
        context.beginPath();
        context.moveTo(width / 2, horizon);
        context.lineTo(width / 2 + (side * (2.05 + column * 2.15) - cameraX) * perspective, height);
        context.stroke();
      }
    }
    const hazeBand = context.createLinearGradient(
      0,
      horizon - height * 0.08,
      0,
      horizon + height * 0.18,
    );
    hazeBand.addColorStop(0, color(haze, 0));
    hazeBand.addColorStop(0.4, color(haze, 0.65));
    hazeBand.addColorStop(1, color(haze, 0));
    context.fillStyle = hazeBand;
    context.fillRect(0, horizon - height * 0.08, width, height * 0.26);
    plants.forEach((plant, index) => {
      if (Math.floor(index / 2) % densityStep) return;
      const distance = plant.distance - cameraDistance;
      if (distance < 0.8 || distance > 46) return;
      const scale = focalLength / distance;
      const horizontal = width / 2 + (plant.horizontal - cameraX) * scale;
      const vertical = horizon + cameraHeight * scale;
      const spriteWidth = 2.7 * scale * plant.scale;
      const spriteHeight = spriteWidth * (260 / 320);
      if (horizontal + spriteWidth * 0.55 < 0 || horizontal - spriteWidth * 0.55 > width) return;
      const farAlpha = distance > 34 ? Math.max(0, 1 - (distance - 34) / 12) : 1;
      context.globalAlpha = distance < 2.4 ? Math.min(farAlpha, (distance - 0.8) / 1.6) : farAlpha;
      const fog = distance < 9 ? 0 : Number(distance >= 20) + 1;
      const drift = motion && sway ? Math.sin(time * 0.9 + plant.phase) * scale * 0.012 : 0;
      context.drawImage(
        sprites[plant.variant][fog],
        horizontal - spriteWidth / 2 + drift,
        vertical - spriteHeight * (238 / 260),
        spriteWidth,
        spriteHeight,
      );
    });
    context.globalAlpha = 1;
    context.fillStyle = 'rgba(255,246,220,.55)';
    dust.forEach((speck) => {
      const horizontal = ((speck.horizontal + time * 0.01 * speck.speed) % 1) * width;
      const vertical = ((((speck.vertical - progress * speck.speed * 0.6) % 1) + 1) % 1) * height;
      context.beginPath();
      context.arc(horizontal, vertical, speck.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.fillStyle = `rgba(255,160,80,${0.1 * (1 - Math.sin(Math.PI * skyProgress))})`;
    context.fillRect(0, 0, width, height);
    const vignette = context.createRadialGradient(
      width / 2,
      height * 0.55,
      height * 0.35,
      width / 2,
      height * 0.55,
      Math.max(width, height) * 0.8,
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(8,16,18,.45)');
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);
  }

  function tick(timestamp) {
    frame = 0;
    if (document.hidden) return;
    if (motion) {
      progress += (target - progress) * 0.085;
      lateral += (targetLateral - lateral) * 0.05;
    }
    const start = performance.now();
    draw(motion ? timestamp / 1000 : 0);
    slowFrames = performance.now() - start > 4 ? slowFrames + 1 : 0;
    if (slowFrames >= 30) {
      densityStep = Math.min(4, densityStep + 1);
      sway = false;
      slowFrames = 0;
    }
    if (motion && (Math.abs(target - progress) > 0.00005
      || Math.abs(targetLateral - lateral) > 0.0005)) frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function onScroll() {
    if (!motion) return;
    const maximum = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    target = Math.min(1, Math.max(0, window.scrollY / maximum));
    wake();
  }

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    onScroll();
    wake();
  }

  function onPointer(event) {
    if (!motion || event.pointerType !== 'mouse') return;
    targetLateral = (event.clientX / width - 0.5) * 2;
    wake();
  }

  function onMotion() {
    motion = getMotion();
    if (!motion) {
      progress = 0;
      lateral = 0;
      targetLateral = 0;
    }
    onScroll();
    wake();
  }

  function onVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      onScroll();
      wake();
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('walk-motion-change', onMotion);
  document.addEventListener('visibilitychange', onVisibility);
  instance = {
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('walk-motion-change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.remove();
      instance = null;
    },
  };
  resize();
  return instance;
}
