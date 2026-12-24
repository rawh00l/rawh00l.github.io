import * as THREE from 'three';
import {
  createBlackPantherMaskPlateTexture,
  createJarvisBlueprintPlateTexture,
  createRadialGlowTexture,
  createSoftParticleTexture,
  createSpiderManSwingPlateTexture,
  createVishnuCosmicSilhouetteTexture,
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
 * 1. LORD VISHNU COSMIC ENTITY (STATIC+3D) & HYPER-DETAILED 3D SUDARSHAN CHAKRA
 * High-res backlit Nitesh Tiwari Ramayana cosmic Vishnu silhouette art plate looming across
 * deep space with 3D volumetric god-rays, orbited by a metallic 3D golden Sudarshan Chakra.
 */
export function createVishnuCosmicScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const plateSize = Math.min(1024, Math.max(512, textureSize * 2));
  const vishnuArtTex = createVishnuCosmicSilhouetteTexture(plateSize);
  const auraTex = createRadialGlowTexture(
    'rgba(255, 250, 210, 0.95)',
    'rgba(96, 165, 250, 0.48)',
    'rgba(29, 78, 216, 0.04)',
    textureSize
  );
  const goldHaloTex = createRadialGlowTexture(
    'rgba(254, 249, 195, 0.98)',
    'rgba(251, 191, 36, 0.58)',
    'rgba(245, 158, 11, 0.0)',
    textureSize
  );

  // A. Deep-space colossal Vishnu Static+3D layered silhouette plane + Volumetric 3D God-Rays
  const titanGroup = new THREE.Group();
  group.add(titanGroup);

  const backlightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 7.6),
    new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  backlightPlane.position.set(0, 0.4, -0.8);
  titanGroup.add(backlightPlane);

  const godRaysGroup = new THREE.Group();
  godRaysGroup.position.set(0, 0.45, -0.65);
  const rayMatGold = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayMatBlue = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayShapeGeo = new THREE.PlaneGeometry(0.42, 6.4);
  rayShapeGeo.translate(0, 3.2, 0);
  for (let i = 0; i < 20; i++) {
    const ray = new THREE.Mesh(rayShapeGeo, i % 2 === 0 ? rayMatGold : rayMatBlue);
    ray.rotation.z = (i / 20) * Math.PI * 2;
    ray.scale.x = 0.55 + (i % 3) * 0.4;
    godRaysGroup.add(ray);
  }
  titanGroup.add(godRaysGroup);

  const silhouettePlate = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({
      map: vishnuArtTex,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  titanGroup.add(silhouettePlate);

  // B. Foreground High-Detail Pure-3D Realistic Sudarshan Chakra
  const chakraGroup = new THREE.Group();
  group.add(chakraGroup);

  const chakraLight = new THREE.PointLight(0xfbbf24, 3.4, 20);
  chakraGroup.add(chakraLight);

  const chakraGlowBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({
      map: goldHaloTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  chakraGlowBackdrop.position.z = -0.15;
  chakraGroup.add(chakraGlowBackdrop);

  const suryaCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.9,
    metalness: 0.3,
    roughness: 0.1,
  });
  const suryaCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), suryaCoreMat);
  chakraGroup.add(suryaCore);

  const chakraGoldHeavyMat = new THREE.MeshStandardMaterial({
    color: 0xfcd34d,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    metalness: 0.94,
    roughness: 0.14,
  });

  const outerChakraHub = new THREE.Group();
  chakraGroup.add(outerChakraHub);
  outerChakraHub.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 12, 72), chakraGoldHeavyMat));
  outerChakraHub.add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 10, 64), chakraGoldHeavyMat));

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
  const lotusPetalShape = new THREE.Shape();
  lotusPetalShape.moveTo(0, 0);
  lotusPetalShape.quadraticCurveTo(-0.11, 0.22, 0, 0.42);
  lotusPetalShape.quadraticCurveTo(0.11, 0.22, 0, 0);
  const lotusPetalGeo = new THREE.ExtrudeGeometry(lotusPetalShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  for (let l = 0; l < 12; l++) {
    const ang = (l / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(lotusPetalGeo, l % 2 === 0 ? chakraGoldHeavyMat : suryaCoreMat);
    petal.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0.03);
    petal.rotation.z = ang - Math.PI * 0.5;
    innerLotusHub.add(petal);
  }

  const sparkCount = 96;
  const sparkPos = new Float32Array(sparkCount * 3);
  for (let s = 0; s < sparkCount; s++) {
    const a = (s / sparkCount) * Math.PI * 2;
    const rad = 1.48 + Math.sin(s * 5.3) * 0.16;
    sparkPos[s * 3] = Math.cos(a) * rad;
    sparkPos[s * 3 + 1] = Math.sin(a) * rad;
    sparkPos[s * 3 + 2] = Math.cos(s * 3.1) * 0.08;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const chakraSparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      color: 0xfef08a,
      map: createSoftParticleTexture(64),
      size: 0.14,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  chakraGroup.add(chakraSparks);

  return {
    group,
    update: ({ elapsed, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, isMobile }) => {
      const titanTarget = new THREE.Vector3(
        mouse.x * 0.45,
        -mouse.y * 0.18 - 0.15,
        cameraZ - 15.2
      );
      titanGroup.position.lerpVectors(figWorldCenter, titanTarget, morph3D);
      titanGroup.scale.setScalar(lerp(0.28, isMobile ? 2.15 : 2.8, morph3D));
      titanGroup.rotation.y = lerp(0, mouse.x * 0.15, morph3D);
      godRaysGroup.rotation.z = elapsed * 0.085 * speed;

      const auraPulse = 0.88 + Math.sin(elapsed * 1.4 * speed) * 0.14 + Math.min(0.25, scrollVel * 1.2);
      backlightPlane.scale.setScalar(auraPulse);
      rayMatGold.opacity = lerp(0.06, 0.16, morph3D) + Math.min(0.1, scrollVel * 0.8);
      rayMatBlue.opacity = lerp(0.05, 0.15, morph3D);

      const chakraTarget = new THREE.Vector3(
        lerp(0, isMobile ? 0.65 : 1.55, morph3D) + mouse.x * 0.95,
        lerp(0, 0.32, morph3D) - mouse.y * 0.45,
        cameraZ - 7.8
      );
      chakraGroup.position.lerpVectors(figWorldCenter.clone().add(new THREE.Vector3(0, 0.12, 0.2)), chakraTarget, morph3D);
      chakraGroup.scale.setScalar(lerp(0.36, isMobile ? 0.92 : 1.15, morph3D));
      chakraGroup.rotation.y = lerp(0, mouse.x * 0.32 - 0.2, morph3D);
      chakraGroup.rotation.x = lerp(0, -mouse.y * 0.2 + 0.12, morph3D);

      const spinRate = speed * (1 + Math.min(1.8, scrollVel * 6));
      outerChakraHub.rotation.z = elapsed * 2.1 * spinRate;
      innerLotusHub.rotation.z = -elapsed * 1.05 * spinRate;
      chakraSparks.rotation.z = elapsed * 2.8 * spinRate;
      chakraLight.intensity = lerp(1.2, 4.5, morph3D) + Math.sin(elapsed * 4) * 0.4;
    },
  };
}

/**
 * 2. WAKANDA VIBRANIUM SAND & RESPONSIVE BLACK PANTHER SILHOUETTE (STATIC+3D)
 * Razor-sharp painted Black Panther mask/necklace silhouette art plate rising behind
 * an interactive 3D Vibranium Sand ocean & 3D kinetic shockwave + claw slash arcs.
 */
export function createWakandaPantherScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  // 3D Interactive Vibranium Sand Waves
  const vibGeo = new THREE.PlaneGeometry(18, 13, 46, 36);
  const vibMat = new THREE.PointsMaterial({
    color: 0xc084fc,
    map: createSoftParticleTexture(64),
    size: 0.135,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const vibPoints = new THREE.Points(vibGeo, vibMat);
  group.add(vibPoints);

  // Static+3D Responsive Black Panther Background Silhouette Plate + 3D Kinetic FX
  const pantherGroup = new THREE.Group();
  group.add(pantherGroup);

  const plateSize = Math.min(1024, Math.max(512, textureSize * 2));
  const pantherPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 5.4),
    new THREE.MeshBasicMaterial({
      map: createBlackPantherMaskPlateTexture(plateSize),
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  pantherGroup.add(pantherPlate);

  // 3D Violet Kinetic Shockwave Ring expanding from Panther chest
  const kineticWaveMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const kineticWave = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.95, 48), kineticWaveMat);
  kineticWave.position.set(0, -0.08, 0.35);
  pantherGroup.add(kineticWave);

  // 3D Glowing Vibranium Claw Slash Arcs
  const clawArcGroup = new THREE.Group();
  clawArcGroup.position.set(0, -0.1, 0.45);
  const slashMat = new THREE.MeshBasicMaterial({
    color: 0xf5d0fe,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let s = -1; s <= 1; s++) {
    const slash = new THREE.Mesh(new THREE.TorusGeometry(1.55 + s * 0.14, 0.014, 6, 36, Math.PI * 0.45), slashMat);
    slash.rotation.z = Math.PI * 0.28 + s * 0.04;
    clawArcGroup.add(slash);
  }
  pantherGroup.add(clawArcGroup);

  let energyCharge = 0;

  return {
    group,
    update: ({ elapsed, dt, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, isMobile }) => {
      vibPoints.scale.setScalar(lerp(0.22, 1.08, morph3D));
      vibPoints.position.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0, -0.24, 0)),
        new THREE.Vector3(0, -1.72, cameraZ - 9.2),
        morph3D
      );
      vibPoints.rotation.x = lerp(0, -Math.PI / 2.55, morph3D);

      const vAttr = vibGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < vAttr.count; i++) {
        const x = vAttr.getX(i);
        const y = vAttr.getY(i);
        const dist = Math.hypot(x - mouse.x * 4.5, y + mouse.y * 3.5);
        const ripple =
          Math.sin(dist * 1.15 - elapsed * 3.1 * speed) * 0.62 +
          Math.cos(x * 0.45 + elapsed * 1.2) * 0.35;
        vAttr.setZ(i, ripple * lerp(0.03, 1.05, morph3D));
      }
      vAttr.needsUpdate = true;

      const impulse = Math.hypot(mouse.x, mouse.y) * 0.28 + scrollVel * 8.0;
      energyCharge = clamp01(lerp(energyCharge, clamp01(0.32 + impulse), dt * 4.5));

      const pantherTarget = new THREE.Vector3(
        mouse.x * 0.65,
        -mouse.y * 0.25 + 0.05 + Math.sin(elapsed * 1.5 * speed) * 0.08,
        cameraZ - 12.6
      );
      pantherGroup.position.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0, 0.16, 0.18)),
        pantherTarget,
        morph3D
      );
      pantherGroup.scale.setScalar(lerp(0.28, isMobile ? 1.45 : 1.95, morph3D));
      pantherGroup.rotation.y = lerp(mouse.x * 0.12, mouse.x * 0.28, morph3D);
      pantherGroup.rotation.x = lerp(-mouse.y * 0.08, -mouse.y * 0.16, morph3D);

      clawArcGroup.rotation.z = Math.sin(elapsed * 1.8 * speed) * 0.18 * morph3D;
      slashMat.opacity = morph3D * (0.25 + energyCharge * 0.65);

      const shockCycle = (elapsed * 0.65 * speed) % 1;
      kineticWave.scale.setScalar(0.55 + shockCycle * 2.9);
      kineticWaveMat.opacity = morph3D * (1 - shockCycle) * (0.28 + energyCharge * 0.58);
    },
  };
}

/**
 * 3. SONY / SPIDER-VERSE WEB-SWINGING (STATIC+3D)
 * Dynamic painted Spider-Man swinging silhouette art plate banking fluidly through
 * a 3D midnight city skyline canyon with illuminated window columns & taut 3D web cable.
 */
export function createSpiderManScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  // Radial Web Matrix Backdrop
  const webMatrixGroup = new THREE.Group();
  group.add(webMatrixGroup);
  const webRings: THREE.Line[] = [];
  const webSpokes = 12;
  for (let r = 1; r <= 5; r++) {
    const rad = r * 0.44;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= webSpokes; s++) {
      const a = (s / webSpokes) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, 0));
    }
    const wLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({
        color: r % 2 === 0 ? 0xef4444 : 0xe2e8f0,
        transparent: true,
        opacity: 0.42,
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
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(Math.cos(a) * 2.4, Math.sin(a) * 2.4, -0.45),
        ]),
        new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.36 })
      )
    );
  }

  // 3D Skyline Canyon Silhouettes with glowing vertical window light trims
  const skylineGroup = new THREE.Group();
  group.add(skylineGroup);
  const buildingMat = new THREE.MeshStandardMaterial({
    color: 0x070914,
    emissive: 0x1e1b4b,
    emissiveIntensity: 0.28,
    metalness: 0.65,
    roughness: 0.38,
  });
  const winStripMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.65 });
  const cityBuildings: THREE.Group[] = [];
  for (let b = 0; b < 14; b++) {
    const tower = new THREE.Group();
    const side = b % 2 === 0 ? -1 : 1;
    const h = 4.8 + (b % 4) * 2.2;
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, h, 1.4), buildingMat);
    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.8, 0.05), winStripMat);
    winStrip.position.set(side * -0.68, 0, 0.45);
    tower.add(bMesh, winStrip);
    tower.position.set(side * (3.2 + (b % 3) * 0.9), -2.5 + h * 0.35, -3.5 - b * 1.9);
    skylineGroup.add(tower);
    cityBuildings.push(tower);
  }

  // Crisp High-Res Static+3D Swinging Silhouette Plate (replaces primitive limbs!)
  const plateSize = Math.min(1024, Math.max(512, textureSize * 2));
  const spideyPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({
      map: createSpiderManSwingPlateTexture(plateSize),
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  group.add(spideyPlate);

  // Taut 3D Glowing Web Line anchored from top hand of art plate to overhead skyscraper
  const webPts = new Float32Array(6);
  const webLineGeo = new THREE.BufferGeometry();
  webLineGeo.setAttribute('position', new THREE.BufferAttribute(webPts, 3));
  const tautWebLine = new THREE.Line(
    webLineGeo,
    new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.94 })
  );
  group.add(tautWebLine);

  const handOffsetLocal = new THREE.Vector3(0.25, 0.96, 0);
  const handWorld = new THREE.Vector3();
  const anchorWorld = new THREE.Vector3();

  return {
    group,
    update: ({ elapsed, morph3D, speed, mouse, figWorldCenter, cameraZ }) => {
      webMatrixGroup.position.lerpVectors(
        figWorldCenter,
        new THREE.Vector3(mouse.x * 0.4, -mouse.y * 0.25, cameraZ - 10.5),
        morph3D
      );
      webMatrixGroup.scale.setScalar(lerp(0.46, 1.35, morph3D));
      webMatrixGroup.rotation.y = lerp(0, mouse.x * 0.22, morph3D);
      webRings.forEach((ring, idx) => {
        ring.position.z = lerp(0, -idx * 0.34 * Math.sin(elapsed * 0.7 + idx), morph3D);
      });

      skylineGroup.visible = morph3D > 0.05;
      skylineGroup.position.z = cameraZ - 8.0;
      cityBuildings.forEach((tower, idx) => {
        const zRush = ((elapsed * 4.5 * speed + idx * 1.9) % 26) - 24;
        tower.position.z = zRush;
      });

      const swingTheta = Math.sin(elapsed * 1.45 * speed) * 1.05;
      const swingY = -Math.cos(swingTheta * 0.7) * 0.7 + 0.35;
      const swingX = Math.sin(swingTheta) * 1.75;
      const angularVel = Math.cos(elapsed * 1.45 * speed);

      const figAnchor = figWorldCenter.clone().add(new THREE.Vector3(0, -0.05, 0.24));
      const worldSwingPos = new THREE.Vector3(
        swingX * morph3D + mouse.x * 0.75,
        swingY * morph3D - mouse.y * 0.32,
        cameraZ - 7.3 + Math.cos(elapsed * 1.45 * speed) * 0.45 * morph3D
      );
      spideyPlate.position.lerpVectors(figAnchor, worldSwingPos, morph3D);
      spideyPlate.scale.setScalar(lerp(0.46, 1.25, morph3D));
      spideyPlate.rotation.z = lerp(0, -swingTheta * 0.34 - angularVel * 0.14, morph3D);
      spideyPlate.rotation.y = lerp(0, mouse.x * 0.28 + angularVel * 0.22, morph3D);

      spideyPlate.updateMatrixWorld(true);
      handWorld.copy(handOffsetLocal).applyMatrix4(spideyPlate.matrixWorld);
      anchorWorld.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0.35, 1.2, 0)),
        new THREE.Vector3(swingX * 0.35 + 1.45, 4.6, cameraZ - 8.5),
        morph3D
      );

      webPts[0] = handWorld.x;
      webPts[1] = handWorld.y;
      webPts[2] = handWorld.z;
      webPts[3] = anchorWorld.x;
      webPts[4] = anchorWorld.y;
      webPts[5] = anchorWorld.z;
      webLineGeo.attributes.position.needsUpdate = true;
    },
  };
}

/**
 * 4. IRON MAN MARK-85 HELMET + FLOATING ARC REACTOR & JARVIS CAD (STATIC+3D)
 * No humanoid torso or ball limbs — crisp precision 3D Mark-85 helmet + detailed
 * Arc Reactor core flanked by Static+3D translucent Jarvis holographic schematics.
 */
export function createIronManScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const hotRodRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    emissive: 0x450a0a,
    emissiveIntensity: 0.28,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const titaniumGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    emissive: 0x78350f,
    emissiveIntensity: 0.25,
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
    emissiveIntensity: 1.85,
  });

  // A. Precision 3D Mark-85 Helmet Core (centered top-front)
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

  // B. Floating 3D New-Element Arc Reactor Turbine Module (below helmet)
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
    'rgba(224, 242, 254, 0.98)',
    'rgba(56, 189, 248, 0.62)',
    'rgba(14, 165, 233, 0.0)',
    textureSize
  );
  const arcGlowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.1),
    new THREE.MeshBasicMaterial({
      map: arcGlowTex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  arcGlowPlane.position.z = 0.05;
  reactorGroup.add(outerCase, coilRing, plasmaRing, triCore, arcGlowPlane);

  // C. Static+3D Jarvis Holographic Blueprint CAD Glass Panels + Concentric HUD Gyroscopes
  const jarvisTex = createJarvisBlueprintPlateTexture(Math.min(512, textureSize));
  const cadMat = new THREE.MeshBasicMaterial({
    map: jarvisTex,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cadLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), cadMat);
  cadLeft.position.set(-1.35, -0.05, -0.25);
  cadLeft.rotation.y = 0.35;
  const cadRight = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), cadMat);
  cadRight.position.set(1.35, -0.05, -0.25);
  cadRight.rotation.y = -0.35;
  group.add(cadLeft, cadRight);

  const hudRings: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.15 + k * 0.32, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({
        color: k % 2 === 0 ? 0x38bdf8 : 0xbae6fd,
        wireframe: k === 2,
        transparent: true,
        opacity: 0.62,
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
      const repulse = 1 + Math.sin(elapsed * 5 * speed) * 0.14 + Math.min(0.35, scrollVel * 1.5);
      arcGlowPlane.scale.setScalar(repulse);
      arcRingMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 4 * speed) * 0.45;

      cadLeft.visible = morph3D > 0.15;
      cadRight.visible = morph3D > 0.15;
      cadLeft.rotation.y = lerp(0, 0.42 + mouse.x * 0.18, morph3D);
      cadRight.rotation.y = lerp(0, -0.42 + mouse.x * 0.18, morph3D);

      hudRings.forEach((ring, k) => {
        ring.position.z = lerp(0, (k - 1.5) * 0.52, morph3D);
        ring.rotation.x = lerp(0, Math.sin(elapsed * 0.65 + k) * 0.42 + mouse.y * 0.25, morph3D);
        ring.rotation.y = lerp(0, Math.cos(elapsed * 0.55 + k) * 0.42 + mouse.x * 0.25, morph3D);
        ring.rotation.z = elapsed * (k % 2 === 0 ? 0.72 : -0.95) * speed;
      });
    },
  };
}
