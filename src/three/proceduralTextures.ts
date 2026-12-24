import * as THREE from 'three';

function makeCanvas(w: number, h = w): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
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
  const [canvas, ctx] = makeCanvas(size * 2, size);
  const w = canvas.width;
  const h = canvas.height;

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
  const [canvas, ctx] = makeCanvas(size, 32);
  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0.0, 'rgba(253, 230, 138, 0.0)');
  grad.addColorStop(0.18, 'rgba(253, 224, 71, 0.72)');
  grad.addColorStop(0.42, 'rgba(254, 243, 199, 0.85)');
  grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.12)');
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

export function createSoftParticleTexture(size = 64): THREE.CanvasTexture {
  return createRadialGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.65)', 'rgba(255,255,255,0.08)', size);
}

/**
 * Hammered Nidavellir Uru metal texture with glowing Asgardian Norse rune channels.
 */
export function createUruMetalTexture(size = 512): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const [colCanvas, colCtx] = makeCanvas(size);
  const [emCanvas, emCtx] = makeCanvas(size);

  colCtx.fillStyle = '#475569';
  colCtx.fillRect(0, 0, size, size);

  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, size, size);

  // Forged hammer dings & metallic grain
  let s = 4219;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 420; i++) {
    const shade = 55 + Math.floor(rand() * 75);
    colCtx.fillStyle = `rgba(${shade}, ${shade + 8}, ${shade + 18}, 0.28)`;
    colCtx.beginPath();
    colCtx.arc(rand() * size, rand() * size, 2 + rand() * 14, 0, Math.PI * 2);
    colCtx.fill();
  }

  // Brushed Uru grain streaks
  colCtx.strokeStyle = 'rgba(226, 232, 240, 0.14)';
  colCtx.lineWidth = 1.5;
  for (let y = 0; y < size; y += 6) {
    colCtx.beginPath();
    colCtx.moveTo(0, y + (rand() - 0.5) * 4);
    colCtx.lineTo(size, y + (rand() - 0.5) * 4);
    colCtx.stroke();
  }

  // Etched Elder Futhark / Asgardian power rune grooves (glow both cyan-blue Odinforce & gold)
  const drawRuneCircuit = (ctx: CanvasRenderingContext2D, stroke: string, width: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = size * 0.5;
    const cy = size * 0.5;
    // Central Asgardian bind-rune diamond + lightning veins
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.16, cy);
    ctx.lineTo(cx, cy + size * 0.28);
    ctx.lineTo(cx - size * 0.16, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - size * 0.22, cy - size * 0.14);
    ctx.lineTo(cx + size * 0.22, cy + size * 0.14);
    ctx.moveTo(cx + size * 0.22, cy - size * 0.14);
    ctx.lineTo(cx - size * 0.22, cy + size * 0.14);
    ctx.stroke();

    // Branching lightning rune channels
    for (let k = 0; k < 6; k++) {
      const y = (0.15 + k * 0.14) * size;
      ctx.beginPath();
      ctx.moveTo(size * 0.1, y);
      ctx.lineTo(size * 0.24, y + 12);
      ctx.lineTo(size * 0.34, y - 8);
      ctx.moveTo(size * 0.9, y);
      ctx.lineTo(size * 0.76, y - 12);
      ctx.lineTo(size * 0.66, y + 8);
      ctx.stroke();
    }
  };

  drawRuneCircuit(colCtx, 'rgba(186, 230, 253, 0.55)', 3);
  drawRuneCircuit(emCtx, '#fde047', 4.5);
  drawRuneCircuit(emCtx, '#bae6fd', 2);

  return {
    map: finalizeTexture(colCanvas, true),
    emissiveMap: finalizeTexture(emCanvas, true),
  };
}

/**
 * Living Groot flora wood-grain bark texture for Stormbreaker's intertwined handle.
 */
export function createGrootBarkTexture(size = 256): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = '#4a2e19';
  ctx.fillRect(0, 0, size, size);

  let s = 881;
  const rand = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(120, 82, 48, 0.6)' : 'rgba(34, 18, 9, 0.65)';
    ctx.lineWidth = 2 + rand() * 4;
    const x = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rand() - 0.5) * 32, size * 0.35, x + (rand() - 0.5) * 32, size * 0.65, x, size);
    ctx.stroke();
  }
  return finalizeTexture(canvas, true);
}

/**
 * Translucent Asgardian / Bifrost Norse Runic Aura Ring texture for Thor's weapon entrance.
 */
export function createNorseRunicMandalaTexture(size = 512): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  const c = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  // Outer Bifrost & Odinforce ring glow
  const ringGrad = ctx.createRadialGradient(c, c, size * 0.25, c, c, size * 0.49);
  ringGrad.addColorStop(0.55, 'rgba(250, 204, 21, 0)');
  ringGrad.addColorStop(0.72, 'rgba(250, 204, 21, 0.42)');
  ringGrad.addColorStop(0.84, 'rgba(56, 189, 248, 0.32)');
  ringGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = ringGrad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.lineWidth = 2.5;
  for (const r of [0.29, 0.36, 0.43, 0.46]) {
    ctx.beginPath();
    ctx.arc(c, c, size * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Carved Norse rune glyphs around perimeter
  const runes = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ', 'ᛁ', 'ᛃ', 'ᛈ', 'ᛉ', 'ᛊ', 'ᛏ', 'ᛒ', 'ᛖ', 'ᛗ', 'ᛚ', 'ᛜ', 'ᛞ', 'ᛟ', '⚡'];
  ctx.font = `bold ${Math.round(size * 0.044)}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef9c3';
  for (let i = 0; i < runes.length; i++) {
    const a = (i / runes.length) * Math.PI * 2;
    ctx.save();
    ctx.translate(c + Math.cos(a) * size * 0.395, c + Math.sin(a) * size * 0.395);
    ctx.rotate(a + Math.PI * 0.5);
    ctx.fillText(runes[i], 0, 0);
    ctx.restore();
  }

  // Vegvisir compass spokes
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * size * 0.14, c + Math.sin(a) * size * 0.14);
    ctx.lineTo(c + Math.cos(a) * size * 0.35, c + Math.sin(a) * size * 0.35);
    ctx.stroke();
  }
  return finalizeTexture(canvas, false);
}

/**
 * High-detail Jarvis Holographic Engineering & Reactor Diagnostics schematic plate (Iron Man HUD).
 */
export function createJarvisBlueprintPlateTexture(size = 512): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(8, 22, 38, 0.28)';
  ctx.fillRect(16, 16, size - 32, size - 32);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 16, size - 32, size - 32);

  // Corner CAD brackets
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3;
  for (const [x, y, dx, dy] of [
    [12, 12, 22, 22],
    [size - 12, 12, -22, 22],
    [12, size - 12, 22, -22],
    [size - 12, size - 12, -22, -22],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy);
    ctx.stroke();
  }

  // Calibration reticle + hex lattice diagnostics
  const c = size * 0.5;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
  ctx.lineWidth = 1.5;
  for (const r of [0.14, 0.24, 0.34]) {
    ctx.setLineDash(r === 0.24 ? [8, 5] : []);
    ctx.beginPath();
    ctx.arc(c, c * 0.85, size * r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Signal waveform trace at bottom
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 36; x <= size - 36; x += 6) {
    const t = (x - 36) / (size - 72);
    const y = size * 0.78 + Math.sin(t * Math.PI * 8) * 18 * Math.sin(t * Math.PI);
    if (x === 36) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Circuit bus trace lines
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(36, size * 0.14);
  ctx.lineTo(size * 0.42, size * 0.14);
  ctx.lineTo(size * 0.48, size * 0.19);
  ctx.lineTo(size - 36, size * 0.19);
  ctx.stroke();

  ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
  ctx.font = `600 ${Math.round(size * 0.028)}px monospace`;
  ctx.fillText('PALLADIUM-FREE SYNTHESIS // 3.2 GJ/s', 34, 42);
  ctx.fillText('THERMAL: 294K • FLUX HARMONICS NOMINAL', 34, size - 28);

  return finalizeTexture(canvas, false);
}

/**
 * Silicon solar photovoltaic grid texture for Orbital Data Telemetry satellites.
 */
export function createSolarPanelTexture(size = 256): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#1e3a8a';
  const cols = 8;
  const rows = 4;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  return finalizeTexture(canvas, false);
}
