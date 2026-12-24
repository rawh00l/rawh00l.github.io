import * as THREE from 'three';
import {
  createJarvisBlueprintPlateTexture,
  createRadialGlowTexture,
  createSoftParticleTexture,
} from './proceduralTextures';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface HeroSceneHandle {
  group: THREE.Group;
  update: (params: {
    elapsed: number;
    dt: number;
    morph3D: number;
    speed: number;
    mouse: { x: number; y: number };
    scrollVel: number;
    figWorldCenter: THREE.Vector3;
    cameraZ: number;
    detailScale: number;
    isMobile: boolean;
  }) => void;
}

/**
 * 1. COSMIC SUDARSHAN CHAKRA & PURE 3D VEDIC SPACE ARCHITECTURE
 * Zero 2D stickers — colossal sculpted 3D Multi-Tiered Cosmic Padma (Lotus), interlocking
 * Sri Yantra sacred geometry spanning full screen space, galactic nebula particles, subtle
 * volumetric god-rays, and foreground metallic golden Sudarshan Chakra.
 */
export function createVishnuCosmicScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const auraTex = createRadialGlowTexture(
    'rgba(255, 248, 200, 0.72)',
    'rgba(59, 130, 246, 0.34)',
    'rgba(15, 23, 42, 0.0)',
    textureSize
  );
  const goldHaloTex = createRadialGlowTexture(
    'rgba(254, 243, 199, 0.85)',
    'rgba(245, 158, 11, 0.36)',
    'rgba(234, 88, 12, 0.0)',
    textureSize
  );

  // A. Deep-Space Colossal 3D Cosmic Temple Mandala + 36-Petal Sculpted 3D Lotus
  const cosmosBackGroup = new THREE.Group();
  group.add(cosmosBackGroup);

  const backlightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  backlightPlane.position.set(0, 0, -2.5);
  cosmosBackGroup.add(backlightPlane);

  // Subtle Wide Volumetric Cosmic Rays spanning screen
  const godRaysGroup = new THREE.Group();
  godRaysGroup.position.set(0, 0, -2.2);
  const rayMatGold = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.075,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayMatBlue = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.085,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayShapeGeo = new THREE.PlaneGeometry(0.45, 11.5);
  rayShapeGeo.translate(0, 5.75, 0);
  for (let i = 0; i < 20; i++) {
    const ray = new THREE.Mesh(rayShapeGeo, i % 2 === 0 ? rayMatGold : rayMatBlue);
    ray.rotation.z = (i / 20) * Math.PI * 2;
    godRaysGroup.add(ray);
  }
  cosmosBackGroup.add(godRaysGroup);

  // Giant 3D Sri Yantra Interlocking Golden Geometric Rings spanning full space
  const yantraGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    metalness: 0.88,
    roughness: 0.22,
  });
  const sapphMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    emissive: 0x1e40af,
    emissiveIntensity: 0.45,
    metalness: 0.4,
    roughness: 0.16,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82,
  });

  const yantraOuterRing = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.025, 10, 96), yantraGoldMat);
  const yantraTriA = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.35, 3), yantraGoldMat);
  const yantraTriB = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.35, 3), sapphMat);
  yantraTriB.rotation.z = Math.PI;
  const yantraOuterOrbital = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.018, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.32 })
  );
  cosmosBackGroup.add(yantraOuterRing, yantraTriA, yantraTriB, yantraOuterOrbital);

  // 3D Sculpted Multi-Tiered Cosmic Padma (Lotus Petals opening in 3D space)
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(-0.38, 0.85, 0, 1.85);
  petalShape.quadraticCurveTo(0.38, 0.85, 0, 0);
  const cosmicPetalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });

  const lotusBackRing = new THREE.Group();
  for (let p = 0; p < 16; p++) {
    const a = (p / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(cosmicPetalGeo, p % 2 === 0 ? sapphMat : yantraGoldMat);
    petal.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, -0.5);
    petal.rotation.z = a - Math.PI * 0.5;
    petal.rotation.x = 0.28;
    lotusBackRing.add(petal);
  }
  cosmosBackGroup.add(lotusBackRing);

  // Wide Galactic Space Nebula Spiral filling periphery
  const nebCount = 420;
  const nebPos = new Float32Array(nebCount * 3);
  const nebCol = new Float32Array(nebCount * 3);
  const cGold = new THREE.Color(0xfde68a);
  const cBlue = new THREE.Color(0x60a5fa);
  for (let i = 0; i < nebCount; i++) {
    const t = i / nebCount;
    const ang = t * Math.PI * 10 + (i % 3) * 2.1;
    const rad = 1.6 + t * 8.2;
    nebPos[i * 3] = Math.cos(ang) * rad;
    nebPos[i * 3 + 1] = Math.sin(ang) * rad * 0.65 + Math.sin(i * 4.1) * 0.4;
    nebPos[i * 3 + 2] = (Math.cos(i * 2.7) * 2.8) - 1.5;
    const mix = i % 2 === 0 ? cGold : cBlue;
    nebCol[i * 3] = mix.r;
    nebCol[i * 3 + 1] = mix.g;
    nebCol[i * 3 + 2] = mix.b;
  }
  const nebGeo = new THREE.BufferGeometry();
  nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
  nebGeo.setAttribute('color', new THREE.BufferAttribute(nebCol, 3));
  const galaxySpiral = new THREE.Points(
    nebGeo,
    new THREE.PointsMaterial({
      size: 0.14,
      map: createSoftParticleTexture(64),
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  cosmosBackGroup.add(galaxySpiral);

  // B. Foreground High-Detail 3D Metallic Golden Sudarshan Chakra
  const chakraGroup = new THREE.Group();
  group.add(chakraGroup);

  const chakraLight = new THREE.PointLight(0xfbbf24, 2.4, 22);
  chakraGroup.add(chakraLight);

  const chakraGlowBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({
      map: goldHaloTex,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  chakraGlowBackdrop.position.z = -0.15;
  chakraGroup.add(chakraGlowBackdrop);

  const suryaCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xd97706,
    emissiveIntensity: 1.25,
    metalness: 0.4,
    roughness: 0.15,
  });
  const suryaCore = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 24), suryaCoreMat);
  chakraGroup.add(suryaCore);

  const chakraGoldHeavyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xb45309,
    emissiveIntensity: 0.55,
    metalness: 0.94,
    roughness: 0.14,
  });

  const outerChakraHub = new THREE.Group();
  chakraGroup.add(outerChakraHub);
  outerChakraHub.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.048, 14, 72), chakraGoldHeavyMat));
  outerChakraHub.add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.026, 10, 64), chakraGoldHeavyMat));

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.07, 0);
  bladeShape.quadraticCurveTo(-0.02, 0.24, 0.14, 0.42);
  bladeShape.quadraticCurveTo(0.06, 0.16, 0.07, 0);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.018);

  const bladeCount = 18;
  for (let r = 0; r < bladeCount; r++) {
    const ang = (r / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, chakraGoldHeavyMat);
    blade.position.set(Math.cos(ang) * 1.11, Math.sin(ang) * 1.11, 0);
    blade.rotation.z = ang - Math.PI * 0.5;
    outerChakraHub.add(blade);
  }

  const innerLotusHub = new THREE.Group();
  chakraGroup.add(innerLotusHub);
  const innerPetalShape = new THREE.Shape();
  innerPetalShape.moveTo(0, 0);
  innerPetalShape.quadraticCurveTo(-0.11, 0.22, 0, 0.42);
  innerPetalShape.quadraticCurveTo(0.11, 0.22, 0, 0);
  const innerPetalGeo = new THREE.ExtrudeGeometry(innerPetalShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  for (let l = 0; l < 12; l++) {
    const ang = (l / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(innerPetalGeo, l % 2 === 0 ? chakraGoldHeavyMat : suryaCoreMat);
    petal.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0.03);
    petal.rotation.z = ang - Math.PI * 0.5;
    innerLotusHub.add(petal);
  }

  return {
    group,
    update: ({ elapsed, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, detailScale, isMobile }) => {
      cosmosBackGroup.position.lerpVectors(
        figWorldCenter,
        new THREE.Vector3(mouse.x * 0.55, -mouse.y * 0.3, cameraZ - 13.5),
        morph3D
      );
      cosmosBackGroup.scale.setScalar(lerp(0.24, isMobile ? 0.92 : 1.15, morph3D));
      cosmosBackGroup.rotation.y = lerp(0, mouse.x * 0.14, morph3D);
      cosmosBackGroup.rotation.x = lerp(0, -mouse.y * 0.1, morph3D);

      yantraOuterRing.rotation.z = elapsed * 0.08 * speed;
      yantraTriA.rotation.z = elapsed * 0.18 * speed;
      yantraTriB.rotation.z = Math.PI - elapsed * 0.14 * speed;
      yantraOuterOrbital.rotation.x = Math.sin(elapsed * 0.35) * 0.35 * morph3D;
      yantraOuterOrbital.rotation.y = elapsed * 0.12 * speed;
      lotusBackRing.rotation.z = -elapsed * 0.12 * speed;
      godRaysGroup.rotation.z = elapsed * 0.06 * speed;
      nebGeo.setDrawRange(0, Math.floor(nebCount * detailScale));
      galaxySpiral.rotation.z = elapsed * 0.05 * speed;

      const chakraTarget = new THREE.Vector3(
        mouse.x * 0.95,
        -mouse.y * 0.42,
        cameraZ - 7.8
      );
      chakraGroup.position.lerpVectors(figWorldCenter.clone().add(new THREE.Vector3(0, 0, 0.2)), chakraTarget, morph3D);
      chakraGroup.scale.setScalar(lerp(0.38, isMobile ? 0.92 : 1.12, morph3D));
      chakraGroup.rotation.y = lerp(0, mouse.x * 0.32, morph3D);
      chakraGroup.rotation.x = lerp(0, -mouse.y * 0.22, morph3D);

      const spinRate = speed * (1 + Math.min(1.6, scrollVel * 5));
      outerChakraHub.rotation.z = elapsed * 1.95 * spinRate;
      innerLotusHub.rotation.z = -elapsed * 1.0 * spinRate;
      chakraLight.intensity = lerp(1.0, 2.8, morph3D);
    },
  };
}

/**
 * 2. WAKANDA VIBRANIUM SAND & SCULPTED 3D FACETED PANTHER TOTEM (FULL-SPACE, ZERO STICKERS)
 * Wall-to-wall 28x18 Vibranium Sand wave ocean, flanking 3D kinetic Vibranium monolith pillars,
 * and an angular low-poly faceted obsidian 3D Panther Crest tracking the cursor.
 */
export function createWakandaPantherScene(scene: THREE.Scene, _textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  // Full-Space 3D Interactive Vibranium Sand Waves (wall-to-wall 28x18 grid!)
  const vibGeo = new THREE.PlaneGeometry(28, 18, 56, 38);
  const vibMat = new THREE.PointsMaterial({
    color: 0xc084fc,
    map: createSoftParticleTexture(64),
    size: 0.145,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const vibPoints = new THREE.Points(vibGeo, vibMat);
  group.add(vibPoints);

  // Peripheral 3D Vibranium Obelisk Spires along left/right flanks for full-screen depth
  const spireGroup = new THREE.Group();
  group.add(spireGroup);
  const spireMat = new THREE.MeshStandardMaterial({
    color: 0x0f0b1c,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.55,
    metalness: 0.82,
    roughness: 0.25,
  });
  const spires: { mesh: THREE.Mesh; baseH: number; phase: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const baseH = 1.6 + (i % 3) * 0.75;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, baseH, 6), spireMat);
    spire.position.set(side * (3.6 + (i % 3) * 1.45), -0.9, -2.5 - Math.floor(i / 2) * 2.2);
    spireGroup.add(spire);
    spires.push({ mesh: spire, baseH, phase: i * 1.1 });
  }

  // Faceted Sculptural 3D Obsidian Panther Totem Crest (chiseled low-poly metal planes, NO spheres!)
  const totemGroup = new THREE.Group();
  group.add(totemGroup);

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x090812,
    emissive: 0x3b0764,
    emissiveIntensity: 0.35,
    metalness: 0.88,
    roughness: 0.22,
    flatShading: true,
  });
  const vibGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf3e8ff,
    emissive: 0xa855f7,
    emissiveIntensity: 1.35,
    metalness: 0.5,
    roughness: 0.15,
  });

  // Faceted angular panther mask extrusion
  const helmShape = new THREE.Shape();
  helmShape.moveTo(0, 0.52);
  helmShape.lineTo(0.28, 0.62);
  helmShape.lineTo(0.54, 1.05); // sharp right ear
  helmShape.lineTo(0.52, 0.35);
  helmShape.lineTo(0.46, -0.22);
  helmShape.lineTo(0.24, -0.68);
  helmShape.lineTo(0, -0.82); // pointed chin
  helmShape.lineTo(-0.24, -0.68);
  helmShape.lineTo(-0.46, -0.22);
  helmShape.lineTo(-0.52, 0.35);
  helmShape.lineTo(-0.54, 1.05); // sharp left ear
  helmShape.lineTo(-0.28, 0.62);
  helmShape.closePath();

  const helmMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(helmShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    }),
    obsidianMat
  );
  helmMesh.geometry.center();
  totemGroup.add(helmMesh);

  // Glowing Slanted Panther Eyes + Necklace Claws around totem neck
  const eyeShape = new THREE.Shape();
  eyeShape.moveTo(-0.14, 0.02);
  eyeShape.lineTo(0.11, -0.05);
  eyeShape.lineTo(0.15, 0.01);
  eyeShape.lineTo(-0.08, 0.08);
  eyeShape.closePath();
  const eyeGeo = new THREE.ShapeGeometry(eyeShape);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf5d0fe });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.22, 0.06, 0.3);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.scale.x = -1;
  eyeR.position.set(0.22, 0.06, 0.3);
  totemGroup.add(eyeL, eyeR);

  for (let i = -3; i <= 3; i++) {
    const a = i * 0.24;
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 4), vibGlowMat);
    claw.position.set(Math.sin(a) * 0.68, -0.95 + (1 - Math.cos(a)) * 0.35, 0.18);
    claw.rotation.z = -a * 0.7 + Math.PI;
    totemGroup.add(claw);
  }

  // 3D Violet Kinetic Shockwave Ring
  const kineticWaveMat = new THREE.MeshBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const kineticWave = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.08, 56), kineticWaveMat);
  totemGroup.add(kineticWave);

  let energyCharge = 0;

  return {
    group,
    update: ({ elapsed, dt, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, isMobile }) => {
      vibPoints.scale.setScalar(lerp(0.16, 1.0, morph3D));
      vibPoints.position.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0, -0.22, 0)),
        new THREE.Vector3(0, -1.75, cameraZ - 10.5),
        morph3D
      );
      vibPoints.rotation.x = lerp(0, -Math.PI / 2.55, morph3D);

      const vAttr = vibGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < vAttr.count; i++) {
        const x = vAttr.getX(i);
        const y = vAttr.getY(i);
        const dist = Math.hypot(x - mouse.x * 6, y + mouse.y * 4);
        const ripple =
          Math.sin(dist * 0.95 - elapsed * 2.9 * speed) * 0.68 +
          Math.cos(x * 0.35 + elapsed * 1.1) * 0.35;
        vAttr.setZ(i, ripple * lerp(0.03, 1.05, morph3D));
      }
      vAttr.needsUpdate = true;

      spireGroup.visible = morph3D > 0.1;
      spireGroup.position.z = cameraZ - 8.5;
      spires.forEach((sp) => {
        const s = 0.75 + Math.sin(elapsed * 2.4 * speed + sp.phase) * 0.28 + Math.min(0.4, scrollVel * 1.5);
        sp.mesh.scale.y = s * morph3D;
      });

      const impulse = Math.hypot(mouse.x, mouse.y) * 0.28 + scrollVel * 8.0;
      energyCharge = clamp01(lerp(energyCharge, clamp01(0.25 + impulse), dt * 4.5));

      totemGroup.position.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0, 0.12, 0.18)),
        new THREE.Vector3(mouse.x * 0.85, -mouse.y * 0.28 + 0.35, cameraZ - 10.2),
        morph3D
      );
      totemGroup.scale.setScalar(lerp(0.42, isMobile ? 1.15 : 1.55, morph3D));
      totemGroup.rotation.y = lerp(0, mouse.x * 0.36, morph3D);
      totemGroup.rotation.x = lerp(0, -mouse.y * 0.22, morph3D);

      vibGlowMat.emissiveIntensity = 0.9 + energyCharge * 1.8;
      const shockCycle = (elapsed * 0.65 * speed) % 1;
      kineticWave.scale.setScalar(0.6 + shockCycle * 3.8);
      kineticWaveMat.opacity = morph3D * (1 - shockCycle) * (0.2 + energyCharge * 0.45);
    },
  };
}

/**
 * 3. REAL 3D ARTICULATED SPIDER & FULL-SPACE WEB ARCHITECTURAL CANYON
 * Zero stickers — genuine 3D metallic-chitin Arachnid Spider with 8 articulated 3-joint
 * legs executing an alternating tetrapod gait steered by screen movement & cursor across
 * a full-viewport 3D tensile silk web spanning edge-to-edge.
 */
export function createSpiderManScene(scene: THREE.Scene, _textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  // Full-Space Architectural Web Lattice (edge-to-edge web silk stretching across the 3D scene)
  const webMatrixGroup = new THREE.Group();
  group.add(webMatrixGroup);

  const webRings: THREE.Line[] = [];
  const webSpokes = 14;
  for (let r = 1; r <= 7; r++) {
    const rad = r * 0.85;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= webSpokes; s++) {
      const a = (s / webSpokes) * Math.PI * 2;
      const sag = Math.sin(s * 3.0) * 0.08 * r;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, sag - r * 0.22));
    }
    const wLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({
        color: r % 2 === 0 ? 0xe11d48 : 0x94a3b8,
        transparent: true,
        opacity: r > 5 ? 0.24 : 0.42,
      })
    );
    webMatrixGroup.add(wLine);
    webRings.push(wLine);
  }
  for (let s = 0; s < webSpokes; s++) {
    const a = (s / webSpokes) * Math.PI * 2;
    webMatrixGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0.2),
          new THREE.Vector3(Math.cos(a) * 9.5, Math.sin(a) * 9.5, -2.8),
        ]),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
      )
    );
  }

  // Real 3D Articulated Arachnid Spider (Obsidian & Crimson Metallic Chitin)
  const spiderRig = new THREE.Group();
  group.add(spiderRig);

  const chitinDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0c12,
    emissive: 0x1e1b2e,
    emissiveIntensity: 0.25,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
  });
  const chitinRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.22,
    clearcoat: 0.9,
  });
  const fangMat = new THREE.MeshBasicMaterial({ color: 0xf87171 });

  // Abdomen (posterior teardrop chitin + crimson hourglass/spine crest)
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), chitinDarkMat);
  abdomen.scale.set(0.92, 0.85, 1.38);
  abdomen.position.set(0, 0.12, -0.58);
  const crimsonSpine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.48), chitinRedMat);
  crimsonSpine.position.set(0, 0.48, -0.56);
  spiderRig.add(abdomen, crimsonSpine);

  // Cephalothorax (carapace + 6 glowing crimson eye cluster + chelicerae fangs)
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), chitinDarkMat);
  thorax.scale.set(0.98, 0.72, 1.05);
  thorax.position.set(0, 0.04, 0.14);
  spiderRig.add(thorax);

  const eyeSizes = [
    [-0.08, 0.12, 0.42, 0.036],
    [0.08, 0.12, 0.42, 0.036],
    [-0.16, 0.14, 0.37, 0.022],
    [0.16, 0.14, 0.37, 0.022],
    [-0.04, 0.18, 0.41, 0.02],
    [0.04, 0.18, 0.41, 0.02],
  ];
  for (const [ex, ey, ez, er] of eyeSizes) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(er, 8, 8), fangMat);
    eye.position.set(ex, ey, ez);
    spiderRig.add(eye);
  }

  for (const side of [-1, 1]) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.18, 6), chitinRedMat);
    fang.position.set(side * 0.08, -0.06, 0.46);
    fang.rotation.x = Math.PI * 0.68;
    spiderRig.add(fang);
  }

  // 8 Articulated 3-Segment Legs (Coxa yaw -> Femur pitch up -> Tibia pitch down to claw tip)
  interface ArachnidLeg {
    coxaPivot: THREE.Group;
    femurPivot: THREE.Group;
    tibiaPivot: THREE.Group;
    side: -1 | 1;
    baseYaw: number;
    phaseOffset: number; // Alternating tetrapod gait: group A = 0, group B = Math.PI
  }
  const legs: ArachnidLeg[] = [];
  const legConfig: Array<{ z: number; baseYaw: number; lenScale: number }> = [
    { z: 0.28, baseYaw: 0.58, lenScale: 1.08 },
    { z: 0.18, baseYaw: 0.18, lenScale: 1.0 },
    { z: 0.08, baseYaw: -0.24, lenScale: 1.02 },
    { z: -0.02, baseYaw: -0.68, lenScale: 1.16 },
  ];

  const femurGeoBase = new THREE.CylinderGeometry(0.036, 0.026, 0.68, 8);
  femurGeoBase.rotateZ(-Math.PI * 0.5);
  femurGeoBase.translate(0.34, 0, 0);

  const tibiaGeoBase = new THREE.CylinderGeometry(0.026, 0.01, 0.92, 8);
  tibiaGeoBase.rotateZ(-Math.PI * 0.5);
  tibiaGeoBase.translate(0.46, 0, 0);

  for (const side of [-1, 1] as const) {
    legConfig.forEach((cfg, idx) => {
      const coxaPivot = new THREE.Group();
      coxaPivot.position.set(side * 0.22, 0.04, cfg.z);
      coxaPivot.scale.setScalar(cfg.lenScale);

      const jointSphere = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), chitinRedMat);
      const femurPivot = new THREE.Group();
      const femurMesh = new THREE.Mesh(femurGeoBase, chitinDarkMat);

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), chitinRedMat);
      const tibiaPivot = new THREE.Group();
      tibiaPivot.position.set(0.68, 0, 0);
      const tibiaMesh = new THREE.Mesh(tibiaGeoBase, chitinDarkMat);

      tibiaPivot.add(kneeJoint, tibiaMesh);
      femurPivot.add(jointSphere, femurMesh, tibiaPivot);
      coxaPivot.add(femurPivot);
      spiderRig.add(coxaPivot);

      const isGroupA = (idx + (side === 1 ? 1 : 0)) % 2 === 0;
      legs.push({
        coxaPivot,
        femurPivot,
        tibiaPivot,
        side,
        baseYaw: cfg.baseYaw,
        phaseOffset: isGroupA ? 0 : Math.PI,
      });
    });
  }

  // Dragline Silk Thread anchored up into space behind the spider
  const dragLinePts = new Float32Array(6);
  const dragLineGeo = new THREE.BufferGeometry();
  dragLineGeo.setAttribute('position', new THREE.BufferAttribute(dragLinePts, 3));
  const dragLine = new THREE.Line(
    dragLineGeo,
    new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.72 })
  );
  group.add(dragLine);

  let gaitCycle = 0;

  return {
    group,
    update: ({ elapsed, dt, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, isMobile }) => {
      webMatrixGroup.position.lerpVectors(
        figWorldCenter,
        new THREE.Vector3(mouse.x * 0.45, -mouse.y * 0.25, cameraZ - 11.2),
        morph3D
      );
      webMatrixGroup.scale.setScalar(lerp(0.32, isMobile ? 0.9 : 1.15, morph3D));
      webMatrixGroup.rotation.y = lerp(0, mouse.x * 0.2, morph3D);
      webMatrixGroup.rotation.x = lerp(0, -mouse.y * 0.14, morph3D);

      // Crawl speed responds directly to screen scroll movement & cursor motion!
      const crawlEnergy = 0.65 + scrollVel * 11.0 + Math.hypot(mouse.x, mouse.y) * 0.55;
      gaitCycle += dt * crawlEnergy * 5.2 * speed;

      // Spider cruises diagonally across the full 3D space canvas as user scrolls/steers!
      const wanderX = Math.sin(elapsed * 0.42 * speed) * 2.4 + mouse.x * 1.9;
      const wanderY = Math.cos(elapsed * 0.55 * speed) * 1.25 - mouse.y * 1.05;
      const spider3DPos = new THREE.Vector3(wanderX, wanderY, cameraZ - 7.8 + Math.sin(elapsed * 0.7) * 0.65);

      spiderRig.position.lerpVectors(figWorldCenter.clone().add(new THREE.Vector3(0, 0, 0.22)), spider3DPos, morph3D);
      spiderRig.scale.setScalar(lerp(0.42, isMobile ? 0.88 : 1.12, morph3D));

      // Steer orientation toward movement vector cleanly
      const vx = Math.cos(elapsed * 0.42 * speed) * 1.0 + mouse.x * 0.45;
      const vy = -Math.sin(elapsed * 0.55 * speed) * 0.68 - mouse.y * 0.35;
      const travelAngle = Math.atan2(vy, vx);
      spiderRig.rotation.set(
        lerp(Math.PI * 0.42, -0.35 - mouse.y * 0.25, morph3D),
        lerp(0.25, Math.PI * 0.5 - travelAngle * 0.35, morph3D),
        lerp(-0.15, Math.sin(elapsed * 0.42) * 0.25, morph3D)
      );

      // Animate all 8 3-joint legs in realistic alternating tetrapod stepping cycle
      legs.forEach((leg) => {
        const phase = gaitCycle + leg.phaseOffset;
        const swing = Math.sin(phase);
        const lift = Math.max(0, Math.cos(phase));

        const mirrorY = leg.side === -1 ? Math.PI - leg.baseYaw : leg.baseYaw;
        leg.coxaPivot.rotation.y = mirrorY + leg.side * swing * 0.26 * (0.3 + morph3D * 0.7);
        leg.femurPivot.rotation.z = 0.68 + lift * 0.44;
        leg.tibiaPivot.rotation.z = -1.78 - lift * 0.32;
      });

      // Silk dragline anchors from spinneret up-back into web corner
      dragLinePts[0] = spiderRig.position.x;
      dragLinePts[1] = spiderRig.position.y;
      dragLinePts[2] = spiderRig.position.z - 0.35;
      dragLinePts[3] = spiderRig.position.x - mouse.x * 2.5 - 2.5 * morph3D;
      dragLinePts[4] = spiderRig.position.y + 4.5 * morph3D + 0.8;
      dragLinePts[5] = cameraZ - 12.0;
      dragLineGeo.attributes.position.needsUpdate = true;
    },
  };
}

/**
 * 4. IRON MAN MARK-85 HELMET + ARC REACTOR & FULL-SPACE JARVIS HUD
 * Zero humanoid torso — crisp 3D Mark-85 Helmet & glowing Arc Reactor turbine
 * embedded inside a full-screen Jarvis visor telemetry array.
 */
export function createIronManScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const hotRodRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    emissive: 0x450a0a,
    emissiveIntensity: 0.22,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const titaniumGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    emissive: 0x78350f,
    emissiveIntensity: 0.2,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 0.9,
  });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.3,
  });
  const arcCyanMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const arcRingMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.45,
  });

  // A. Precision 3D Mark-85 Helmet Core
  const helmetGroup = new THREE.Group();
  helmetGroup.position.set(0, 0.32, 0.1);
  group.add(helmetGroup);

  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 24), hotRodRedMat);
  crown.scale.set(0.86, 1.06, 1.02);
  helmetGroup.add(crown);

  const cheekArmorL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.42, 8), hotRodRedMat);
  cheekArmorL.position.set(-0.28, -0.14, 0.12);
  cheekArmorL.rotation.z = 0.22;
  const cheekArmorR = cheekArmorL.clone();
  cheekArmorR.position.x = 0.28;
  cheekArmorR.rotation.z = -0.22;
  helmetGroup.add(cheekArmorL, cheekArmorR);

  const faceShape = new THREE.Shape();
  faceShape.moveTo(-0.2, 0.26);
  faceShape.lineTo(0.2, 0.26);
  faceShape.lineTo(0.22, 0.05);
  faceShape.lineTo(0.14, -0.28);
  faceShape.lineTo(-0.14, -0.28);
  faceShape.lineTo(-0.22, 0.05);
  faceShape.closePath();
  const faceplate = new THREE.Mesh(
    new THREE.ExtrudeGeometry(faceShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.025,
    }),
    titaniumGoldMat
  );
  faceplate.position.set(0, -0.02, 0.33);
  helmetGroup.add(faceplate);

  const slitGeo = new THREE.BoxGeometry(0.135, 0.04, 0.06);
  const eyeSlitL = new THREE.Mesh(slitGeo, arcCyanMat);
  eyeSlitL.position.set(-0.11, 0.05, 0.465);
  eyeSlitL.rotation.z = -0.16;
  const eyeSlitR = new THREE.Mesh(slitGeo, arcCyanMat);
  eyeSlitR.position.set(0.11, 0.05, 0.465);
  eyeSlitR.rotation.z = 0.16;
  helmetGroup.add(eyeSlitL, eyeSlitR);

  // B. Floating 3D Arc Reactor Turbine Module
  const reactorGroup = new THREE.Group();
  reactorGroup.position.set(0, -0.58, 0.28);
  group.add(reactorGroup);

  const outerCase = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 16, 48), gunmetalMat);
  const coilRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 12, 42), titaniumGoldMat);
  const plasmaRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 12, 36), arcRingMat);
  const triCore = new THREE.Mesh(new THREE.CircleGeometry(0.16, 3), arcCyanMat);
  triCore.rotation.z = -Math.PI * 0.5;
  triCore.position.z = 0.02;

  const arcGlowTex = createRadialGlowTexture(
    'rgba(224, 242, 254, 0.92)',
    'rgba(56, 189, 248, 0.48)',
    'rgba(14, 165, 233, 0.0)',
    textureSize
  );
  const arcGlowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({
      map: arcGlowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  arcGlowPlane.position.z = 0.05;
  reactorGroup.add(outerCase, coilRing, plasmaRing, triCore, arcGlowPlane);

  // C. Wide Full-Screen Jarvis Holographic CAD Panels + Outer Peripheral HUD Rings
  const jarvisTex = createJarvisBlueprintPlateTexture(Math.min(512, textureSize));
  const cadMat = new THREE.MeshBasicMaterial({
    map: jarvisTex,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cadLeft = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), cadMat);
  cadLeft.position.set(-2.9, 0.1, -0.8);
  const cadRight = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), cadMat);
  cadRight.position.set(2.9, 0.1, -0.8);
  group.add(cadLeft, cadRight);

  const hudRings: THREE.Mesh[] = [];
  for (let k = 0; k < 5; k++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.25 + k * 0.75, 0.014, 8, 72),
      new THREE.MeshBasicMaterial({
        color: k % 2 === 0 ? 0x38bdf8 : 0xbae6fd,
        wireframe: k === 3,
        transparent: true,
        opacity: k > 2 ? 0.34 : 0.56,
        blending: THREE.AdditiveBlending,
      })
    );
    group.add(ring);
    hudRings.push(ring);
  }

  return {
    group,
    update: ({ elapsed, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ }) => {
      group.scale.setScalar(lerp(0.42, 1.08, morph3D));
      group.position.lerpVectors(
        figWorldCenter,
        new THREE.Vector3(mouse.x * 0.9, -mouse.y * 0.4, cameraZ - 8.0),
        morph3D
      );

      helmetGroup.rotation.y = lerp(0.14, mouse.x * 0.42, morph3D);
      helmetGroup.rotation.x = lerp(0, -mouse.y * 0.24, morph3D);
      helmetGroup.position.y = 0.32 + Math.sin(elapsed * 1.6 * speed) * 0.06 * morph3D;

      reactorGroup.rotation.z = elapsed * 0.55 * speed;
      reactorGroup.rotation.y = lerp(0, mouse.x * 0.25, morph3D);
      const repulse = 1 + Math.sin(elapsed * 5 * speed) * 0.12 + Math.min(0.3, scrollVel * 1.2);
      arcGlowPlane.scale.setScalar(repulse);
      arcRingMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 4 * speed) * 0.35;

      cadLeft.visible = morph3D > 0.12;
      cadRight.visible = morph3D > 0.12;
      cadLeft.rotation.y = lerp(0, 0.42 + mouse.x * 0.18, morph3D);
      cadRight.rotation.y = lerp(0, -0.42 + mouse.x * 0.18, morph3D);

      hudRings.forEach((ring, k) => {
        ring.position.z = lerp(0, (k - 2) * 0.65, morph3D);
        ring.rotation.x = lerp(0, Math.sin(elapsed * 0.65 + k) * 0.42 + mouse.y * 0.25, morph3D);
        ring.rotation.y = lerp(0, Math.cos(elapsed * 0.55 + k) * 0.42 + mouse.x * 0.25, morph3D);
        ring.rotation.z = elapsed * (k % 2 === 0 ? 0.62 : -0.82) * speed;
      });
    },
  };
}
