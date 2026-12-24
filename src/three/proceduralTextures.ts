import * as THREE from 'three';

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-contrast procedural planetary surface textures with storms, craters, or continents.
 */
export function createPlanetTexture(
  kind: 'sun' | 'mars' | 'earth' | 'jupiter' | 'saturn',
  size = 512
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  // Deterministic pseudo-random helper
  let seed = kind.charCodeAt(0) * 977 + kind.charCodeAt(1) * 313;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  if (kind === 'sun') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(0.5, '#fbbf24');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,251,235,0.42)' : 'rgba(234,88,12,0.34)';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 8 + rand() * 34, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(canvas, true);
  }

  if (kind === 'mars') {
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 95; i++) {
      ctx.fillStyle = rand() > 0.45 ? 'rgba(234,88,12,0.42)' : 'rgba(67,20,7,0.45)';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 6 + rand() * 44, 0, Math.PI * 2);
      ctx.fill();
    }
    // Polar ice cap
    ctx.fillStyle = 'rgba(241,245,249,0.5)';
    ctx.fillRect(0, 0, w, h * 0.06);
    ctx.fillRect(0, h * 0.94, w, h * 0.06);
    return finalizeTexture(canvas, true);
  }

  if (kind === 'earth') {
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, '#1e3a8a');
    oceanGrad.addColorStop(0.5, '#0369a1');
    oceanGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    // Continents
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = rand() > 0.3 ? 'rgba(34,197,94,0.68)' : 'rgba(202,138,4,0.55)';
      ctx.beginPath();
      ctx.ellipse(
        rand() * w,
        h * 0.15 + rand() * (h * 0.7),
        18 + rand() * 64,
        12 + rand() * 38,
        rand() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Swirl clouds
    ctx.fillStyle = 'rgba(248,250,252,0.34)';
    for (let c = 0; c < 36; c++) {
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 35 + rand() * 90, 6 + rand() * 14, rand() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(canvas, true);
  }

  if (kind === 'jupiter' || kind === 'saturn') {
    const palette =
      kind === 'jupiter'
        ? ['#78350f', '#d97706', '#fef3c7', '#b45309', '#f59e0b', '#e7e5e4']
        : ['#a16207', '#eab308', '#fef9c3', '#ca8a04', '#fde68a'];
    for (let y = 0; y < h; y += 6) {
      const bandColor = palette[Math.floor((y / h) * palette.length * 2.4 + rand() * 0.6) % palette.length];
      ctx.fillStyle = bandColor;
      ctx.fillRect(0, y, w, 7);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let s = 0; s < 26; s++) {
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 24 + rand() * 80, 4 + rand() * 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (kind === 'jupiter') {
      ctx.fillStyle = 'rgba(185,28,28,0.72)';
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.62, 34, 18, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(canvas, true);
  }

  return finalizeTexture(canvas, true);
}

/**
 * Generates radial Cassini-division Saturn ring alpha/color texture.
 */
export function createSaturnRingTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0.0, 'rgba(253, 230, 138, 0.0)');
  grad.addColorStop(0.18, 'rgba(253, 224, 71, 0.72)');
  grad.addColorStop(0.42, 'rgba(254, 243, 199, 0.85)');
  grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.12)'); // Cassini division
  grad.addColorStop(0.62, 'rgba(252, 211, 77, 0.78)');
  grad.addColorStop(0.84, 'rgba(245, 158, 11, 0.45)');
  grad.addColorStop(1.0, 'rgba(253, 230, 138, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, 32);
  return finalizeTexture(canvas, false);
}

/**
 * Generates soft radial glow sprite/billboard texture for divine cosmic backlights and corona halos.
 */
export function createRadialGlowTexture(
  innerHex: string,
  midHex: string,
  outerHex: string,
  size = 256
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.28, midHex);
  grad.addColorStop(0.65, outerHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, false);
}

/**
 * Generates soft circular particle sprite so points read as crisp cosmic bokeh / snowflakes instead of hard squares.
 */
export function createSoftParticleTexture(size = 64): THREE.CanvasTexture {
  return createRadialGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.65)', 'rgba(255,255,255,0.08)', size);
}
