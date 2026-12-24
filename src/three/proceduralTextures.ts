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
 * High-resolution layered Static+3D cosmic Lord Vishnu painterly silhouette art plate
 * (Nitesh Tiwari Ramayana / Mahavatar celestial aesthetic — smooth backlit silhouette, zero primitive geometry).
 */
export function createVishnuCosmicSilhouetteTexture(size = 1024): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  const w = size;
  const h = size;
  const cx = w * 0.5;
  ctx.clearRect(0, 0, w, h);

  // Backlight Prabha corona behind crown & broad cosmic shoulders
  const aura = ctx.createRadialGradient(cx, h * 0.34, w * 0.04, cx, h * 0.38, w * 0.48);
  aura.addColorStop(0.0, 'rgba(255, 250, 215, 0.92)');
  aura.addColorStop(0.22, 'rgba(251, 191, 36, 0.45)');
  aura.addColorStop(0.55, 'rgba(59, 130, 246, 0.25)');
  aura.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  // Smooth rim shadow for backlit silhouette feel
  ctx.shadowColor = 'rgba(147, 197, 253, 0.85)';
  ctx.shadowBlur = size * 0.025;

  // Body cosmic gradient (void obsidian -> sapphire cosmic rim)
  const bodyGrad = ctx.createLinearGradient(cx, h * 0.08, cx, h * 0.96);
  bodyGrad.addColorStop(0.0, '#090e26');
  bodyGrad.addColorStop(0.45, '#050817');
  bodyGrad.addColorStop(0.82, 'rgba(7, 12, 32, 0.85)');
  bodyGrad.addColorStop(1.0, 'rgba(7, 12, 32, 0.0)');
  ctx.fillStyle = bodyGrad;

  // Majestic Four-Armed Cosmic Silhouette with Kirita Mukut Crown & Shankha
  ctx.beginPath();
  // Crown Spire
  ctx.moveTo(cx, h * 0.06);
  ctx.lineTo(cx + w * 0.022, h * 0.13);
  ctx.quadraticCurveTo(cx + w * 0.055, h * 0.17, cx + w * 0.048, h * 0.22);
  // Head cheek -> neck
  ctx.quadraticCurveTo(cx + w * 0.06, h * 0.27, cx + w * 0.042, h * 0.31);
  // Broad right shoulder -> upper raised Chakra arm
  ctx.quadraticCurveTo(cx + w * 0.14, h * 0.33, cx + w * 0.23, h * 0.29);
  ctx.quadraticCurveTo(cx + w * 0.31, h * 0.23, cx + w * 0.34, h * 0.17);
  // Hand poised under Chakra
  ctx.quadraticCurveTo(cx + w * 0.36, h * 0.19, cx + w * 0.32, h * 0.27);
  ctx.quadraticCurveTo(cx + w * 0.25, h * 0.36, cx + w * 0.19, h * 0.4);
  // Lower right arm poised with grace
  ctx.quadraticCurveTo(cx + w * 0.29, h * 0.5, cx + w * 0.27, h * 0.64);
  ctx.quadraticCurveTo(cx + w * 0.22, h * 0.66, cx + w * 0.18, h * 0.53);
  // Tapered cosmic torso dissolving downward
  ctx.quadraticCurveTo(cx + w * 0.14, h * 0.72, cx + w * 0.19, h * 0.96);
  ctx.lineTo(cx - w * 0.19, h * 0.96);
  // Left waist up -> lower left arm holding Gada curve
  ctx.quadraticCurveTo(cx - w * 0.14, h * 0.72, cx - w * 0.18, h * 0.53);
  ctx.quadraticCurveTo(cx - w * 0.22, h * 0.66, cx - w * 0.27, h * 0.64);
  ctx.quadraticCurveTo(cx - w * 0.29, h * 0.5, cx - w * 0.19, h * 0.4);
  // Upper left arm holding Shankha (Conch)
  ctx.quadraticCurveTo(cx - w * 0.26, h * 0.36, cx - w * 0.33, h * 0.26);
  ctx.quadraticCurveTo(cx - w * 0.38, h * 0.2, cx - w * 0.33, h * 0.16);
  ctx.quadraticCurveTo(cx - w * 0.28, h * 0.21, cx - w * 0.22, h * 0.29);
  ctx.quadraticCurveTo(cx - w * 0.14, h * 0.33, cx - w * 0.042, h * 0.31);
  // Left cheek & crown symmetry
  ctx.quadraticCurveTo(cx - w * 0.06, h * 0.27, cx - w * 0.048, h * 0.22);
  ctx.quadraticCurveTo(cx - w * 0.055, h * 0.17, cx - w * 0.022, h * 0.13);
  ctx.closePath();
  ctx.fill();

  // Golden rim stroke highlighting crown, shoulders & sacred Vaijayanti garland
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.lineWidth = size * 0.004;
  ctx.stroke();

  // Glowing Urdhva Pundra Tilak on forehead
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = size * 0.0045;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.012, h * 0.225);
  ctx.quadraticCurveTo(cx, h * 0.265, cx + w * 0.012, h * 0.225);
  ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(cx, h * 0.245, w * 0.0045, 0, Math.PI * 2);
  ctx.fill();

  // Luminous Kaustubha Chest Jewel & Vaijayanti cosmic arc
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = size * 0.004;
  ctx.beginPath();
  ctx.arc(cx, h * 0.33, w * 0.085, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();
  const jewel = ctx.createRadialGradient(cx, h * 0.42, 0, cx, h * 0.42, w * 0.028);
  jewel.addColorStop(0, '#ffffff');
  jewel.addColorStop(0.4, '#38bdf8');
  jewel.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = jewel;
  ctx.beginPath();
  ctx.arc(cx, h * 0.42, w * 0.028, 0, Math.PI * 2);
  ctx.fill();

  // Subtle internal cosmic nebula galaxy wisps inside the silhouette
  for (let i = 0; i < 45; i++) {
    const px = cx + Math.sin(i * 4.7) * w * 0.14;
    const py = h * 0.36 + ((i * 19) % 45) * 0.011 * h;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.65)' : 'rgba(96, 165, 250, 0.55)';
    ctx.beginPath();
    ctx.arc(px, py, size * 0.002 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return finalizeTexture(canvas, false);
}

/**
 * High-resolution layered Static+3D Wakandan Black Panther obsidian portrait/crouch mask plate
 * with glowing slanted eyes, etched Vibranium circuit weaves, and glowing tooth-necklace collar.
 */
export function createBlackPantherMaskPlateTexture(size = 1024): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  const w = size;
  const h = size;
  const cx = w * 0.5;
  ctx.clearRect(0, 0, w, h);

  // Violet Vibranium aura behind the Panther silhouette
  const glow = ctx.createRadialGradient(cx, h * 0.44, w * 0.05, cx, h * 0.48, w * 0.46);
  glow.addColorStop(0, 'rgba(192, 132, 252, 0.68)');
  glow.addColorStop(0.45, 'rgba(126, 34, 206, 0.28)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.shadowColor = 'rgba(192, 132, 252, 0.9)';
  ctx.shadowBlur = size * 0.02;

  const panthGrad = ctx.createLinearGradient(cx, h * 0.14, cx, h * 0.95);
  panthGrad.addColorStop(0, '#0b0a14');
  panthGrad.addColorStop(0.65, '#07060d');
  panthGrad.addColorStop(1, 'rgba(7, 6, 13, 0)');
  ctx.fillStyle = panthGrad;

  // Sleek pointed Wakandan Panther Mask + Muscular Shoulders Silhouette
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.22); // Crown top
  ctx.lineTo(cx + w * 0.085, h * 0.18);
  ctx.lineTo(cx + w * 0.145, h * 0.09); // Sharp Right Ear tip
  ctx.lineTo(cx + w * 0.14, h * 0.25); // Temple
  ctx.quadraticCurveTo(cx + w * 0.15, h * 0.37, cx + w * 0.11, h * 0.46); // Cheekbone -> neck
  ctx.quadraticCurveTo(cx + w * 0.28, h * 0.51, cx + w * 0.4, h * 0.72); // Prowling Right Shoulder
  ctx.lineTo(cx + w * 0.36, h * 0.95);
  ctx.lineTo(cx - w * 0.36, h * 0.95);
  ctx.lineTo(cx - w * 0.4, h * 0.72); // Prowling Left Shoulder
  ctx.quadraticCurveTo(cx - w * 0.28, h * 0.51, cx - w * 0.11, h * 0.46);
  ctx.quadraticCurveTo(cx - w * 0.15, h * 0.37, cx - w * 0.14, h * 0.25);
  ctx.lineTo(cx - w * 0.145, h * 0.09); // Sharp Left Ear tip
  ctx.lineTo(cx - w * 0.085, h * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.55)';
  ctx.lineWidth = size * 0.0035;
  ctx.stroke();

  // Sharp Vibranium Nanotech Face Circuitry Lines
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.48)';
  ctx.lineWidth = size * 0.003;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * w * 0.02, h * 0.24);
    ctx.lineTo(cx + dir * w * 0.09, h * 0.29);
    ctx.lineTo(cx + dir * w * 0.085, h * 0.41);
    ctx.lineTo(cx + dir * w * 0.03, h * 0.47);
    ctx.stroke();
  }

  // Piercing Slanted White-Violet Glowing Eyes
  ctx.fillStyle = '#fae8ff';
  ctx.shadowColor = '#e879f9';
  ctx.shadowBlur = size * 0.018;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * w * 0.035, h * 0.345);
    ctx.quadraticCurveTo(cx + dir * w * 0.075, h * 0.32, cx + dir * w * 0.115, h * 0.3);
    ctx.quadraticCurveTo(cx + dir * w * 0.085, h * 0.355, cx + dir * w * 0.035, h * 0.345);
    ctx.fill();
  }

  // Wakandan Kinetic Vibranium Claw Tooth Necklace (11 sharp triangular teeth)
  ctx.fillStyle = '#e9d5ff';
  ctx.shadowColor = '#a855f7';
  ctx.shadowBlur = size * 0.022;
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.18;
    const tx = cx + Math.sin(a) * w * 0.155;
    const ty = h * 0.5 + Math.cos(a) * h * 0.075;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(-a);
    ctx.beginPath();
    ctx.moveTo(-w * 0.012, 0);
    ctx.lineTo(w * 0.012, 0);
    ctx.lineTo(0, h * 0.055);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  return finalizeTexture(canvas, false);
}

/**
 * Dynamic Sony / Spider-Verse inspired swinging silhouette art plate (Static+3D)
 * with curved agile anatomy, bright white Spider-Man eye lenses, and web-shooting pose.
 */
export function createSpiderManSwingPlateTexture(size = 1024): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  const w = size;
  const h = size;
  ctx.clearRect(0, 0, w, h);

  // Electric red-cyan Spider-Verse rim aura
  const aura = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.04, w * 0.5, h * 0.5, w * 0.44);
  aura.addColorStop(0, 'rgba(239, 68, 68, 0.38)');
  aura.addColorStop(0.55, 'rgba(59, 130, 246, 0.22)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.shadowColor = 'rgba(239, 68, 68, 0.9)';
  ctx.shadowBlur = size * 0.022;

  const suitGrad = ctx.createLinearGradient(w * 0.3, h * 0.15, w * 0.7, h * 0.85);
  suitGrad.addColorStop(0, '#dc2626');
  suitGrad.addColorStop(0.42, '#7f1d1d');
  suitGrad.addColorStop(0.75, '#1e3a8a');
  suitGrad.addColorStop(1, '#090b1a');
  ctx.fillStyle = suitGrad;

  // Dynamic curved mid-air swing silhouette:
  // Raised right hand reaching top-right, tucked left knee forward, trailing right leg back!
  ctx.beginPath();
  // Top web-gripping hand (top right-center)
  ctx.moveTo(w * 0.58, h * 0.12);
  ctx.quadraticCurveTo(w * 0.63, h * 0.18, w * 0.55, h * 0.33); // Forearm -> Shoulder
  // Head & Neck
  ctx.quadraticCurveTo(w * 0.57, h * 0.29, w * 0.52, h * 0.27);
  ctx.quadraticCurveTo(w * 0.43, h * 0.26, w * 0.41, h * 0.35);
  ctx.quadraticCurveTo(w * 0.41, h * 0.42, w * 0.46, h * 0.43);
  // Tucked Left Arm trailing down-left
  ctx.quadraticCurveTo(w * 0.34, h * 0.44, w * 0.25, h * 0.56);
  ctx.quadraticCurveTo(w * 0.23, h * 0.59, w * 0.28, h * 0.59);
  ctx.quadraticCurveTo(w * 0.36, h * 0.51, w * 0.42, h * 0.49);
  // Ribcage -> Hip -> Tucked Knee forward
  ctx.quadraticCurveTo(w * 0.42, h * 0.58, w * 0.34, h * 0.68);
  ctx.quadraticCurveTo(w * 0.32, h * 0.74, w * 0.44, h * 0.8); // Bent tucked shin
  ctx.quadraticCurveTo(w * 0.47, h * 0.81, w * 0.46, h * 0.76);
  ctx.quadraticCurveTo(w * 0.41, h * 0.7, w * 0.49, h * 0.63);
  // Trailing extended leg sweeping back-right
  ctx.quadraticCurveTo(w * 0.62, h * 0.73, w * 0.76, h * 0.84);
  ctx.quadraticCurveTo(w * 0.79, h * 0.85, w * 0.77, h * 0.79);
  ctx.quadraticCurveTo(w * 0.66, h * 0.66, w * 0.56, h * 0.54);
  // Ribcage back up to raised right shoulder -> forearm -> hand
  ctx.quadraticCurveTo(w * 0.57, h * 0.43, w * 0.59, h * 0.35);
  ctx.quadraticCurveTo(w * 0.67, h * 0.22, w * 0.61, h * 0.12);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.lineWidth = size * 0.004;
  ctx.stroke();

  // Signature glowing white angular Spider-Man eye lenses
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = size * 0.012;
  ctx.beginPath();
  ctx.moveTo(w * 0.435, h * 0.355);
  ctx.quadraticCurveTo(w * 0.465, h * 0.33, w * 0.48, h * 0.37);
  ctx.quadraticCurveTo(w * 0.45, h * 0.385, w * 0.435, h * 0.355);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.515, h * 0.355);
  ctx.quadraticCurveTo(w * 0.505, h * 0.325, w * 0.49, h * 0.365);
  ctx.quadraticCurveTo(w * 0.505, h * 0.385, w * 0.515, h * 0.355);
  ctx.fill();
  ctx.restore();

  return finalizeTexture(canvas, false);
}

/**
 * Translucent Static+3D Jarvis Holographic Blueprint Telemetry pane texture for Iron Man HUD.
 */
export function createJarvisBlueprintPlateTexture(size = 512): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  // Corner ticks
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3.5;
  for (const [x, y, dx, dy] of [
    [14, 14, 24, 24],
    [size - 14, 14, -24, 24],
    [14, size - 14, 24, -24],
    [size - 14, size - 14, -24, -24],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy);
    ctx.stroke();
  }

  // Concentric calibration dial & telemetry bars
  const c = size * 0.5;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.lineWidth = 1.5;
  for (const r of [0.18, 0.32, 0.41]) {
    ctx.setLineDash(r === 0.32 ? [10, 6] : []);
    ctx.beginPath();
    ctx.arc(c, c, size * r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
  ctx.font = `600 ${Math.round(size * 0.032)}px monospace`;
  ctx.fillText('MARK LXXXV // ARC OUTPUT 3.2 GJ/s', 34, 48);
  ctx.fillText('JARVIS TELEMETRY // TARGET LOCKED', 34, size - 32);

  return finalizeTexture(canvas, false);
}
