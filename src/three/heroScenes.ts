import * as THREE from 'three';
import { createRadialGlowTexture, createSoftParticleTexture } from './proceduralTextures';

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
 * 1. LORD VISHNU COSMIC TITAN & REALISTIC SUDARSHAN CHAKRA
 * Colossal cosmic entity silhouette looming across deep space with divine backlight aura,
 * volumetric god-rays, and an intricate multi-layered metallic + solar Sudarshan Chakra.
 */
export function createVishnuCosmicScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const auraTex = createRadialGlowTexture(
    'rgba(255, 250, 210, 0.95)',
    'rgba(96, 165, 250, 0.48)',
    'rgba(29, 78, 216, 0.06)',
    textureSize
  );
  const goldHaloTex = createRadialGlowTexture(
    'rgba(254, 249, 195, 0.95)',
    'rgba(251, 191, 36, 0.55)',
    'rgba(245, 158, 11, 0.0)',
    textureSize
  );

  // A. Deep-space colossal Vishnu cosmic silhouette + backlit divine prabha
  const titanGroup = new THREE.Group();
  group.add(titanGroup);

  const cosmicSilhouetteMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uRimColor: { value: new THREE.Color(0x60a5fa) },
      uGoldRim: { value: new THREE.Color(0xfde68a) },
      uBodyColor: { value: new THREE.Color(0x050816) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uRimColor;
      uniform vec3 uGoldRim;
      uniform vec3 uBodyColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.35);
        float crestMix = smoothstep(-0.5, 1.8, vLocalPos.y);
        vec3 rim = mix(uRimColor, uGoldRim, crestMix * 0.65);
        // Organic cosmic nebula & subtle golden stardust shimmer (no regular grid pattern)
        float nebula = 0.5 + 0.5 * sin(vLocalPos.x * 3.1 + vLocalPos.y * 2.7 + uTime * 0.35) * cos(vLocalPos.z * 4.3 - uTime * 0.25);
        float microStar = pow(max(0.0, sin(vLocalPos.x * 37.3 + vLocalPos.y * 51.7) * sin(vLocalPos.y * 29.1 + uTime * 0.5)), 24.0);
        vec3 col = uBodyColor + uRimColor * nebula * 0.14 + rim * fresnel * 1.85 + uGoldRim * microStar * 0.8;
        gl_FragColor = vec4(col, 0.96);
      }
    `,
    transparent: true,
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.72,
    metalness: 0.9,
    roughness: 0.2,
  });

  // Sculpted cosmic torso & broad divine shoulders
  const torsoGeo = new THREE.CylinderGeometry(0.92, 0.56, 2.2, 24);
  const torso = new THREE.Mesh(torsoGeo, cosmicSilhouetteMat);
  torso.position.set(0, -0.55, 0);
  titanGroup.add(torso);

  const shoulderSpan = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), cosmicSilhouetteMat);
  shoulderSpan.scale.set(1.45, 0.52, 0.62);
  shoulderSpan.position.set(0, 0.38, 0);
  titanGroup.add(shoulderSpan);

  // Sacred necklace / Vaijayanti cosmic arc & Kaustubha chest jewel
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 10, 40, Math.PI * 1.25), goldTrimMat);
  neckCollar.position.set(0, 0.5, 0.25);
  neckCollar.rotation.z = Math.PI * 0.875;
  titanGroup.add(neckCollar);

  const kaustubha = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  kaustubha.position.set(0, 0.05, 0.66);
  titanGroup.add(kaustubha);

  // Head & serene Kirita Mukut (tiered Vedic crown)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), cosmicSilhouetteMat);
  head.scale.set(0.88, 1.06, 0.92);
  head.position.set(0, 0.98, 0.04);
  titanGroup.add(head);

  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.33, 0.58, 20), goldTrimMat);
  crownBase.position.set(0, 1.48, 0.02);
  const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.54, 16), goldTrimMat);
  crownSpire.position.set(0, 1.98, 0.02);
  const tilak = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.14, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  tilak.position.set(0, 1.08, 0.36);
  titanGroup.add(crownBase, crownSpire, tilak);

  // Four cosmic arms silhouette (two raised outer arms holding Chakra & Shankha, two lower poised)
  const armGeo = new THREE.CylinderGeometry(0.14, 0.1, 1.35, 14);
  const upperRightArm = new THREE.Mesh(armGeo, cosmicSilhouetteMat);
  upperRightArm.position.set(1.22, 0.72, 0.15);
  upperRightArm.rotation.z = -0.62;
  const upperLeftArm = new THREE.Mesh(armGeo, cosmicSilhouetteMat);
  upperLeftArm.position.set(-1.22, 0.72, 0.15);
  upperLeftArm.rotation.z = 0.62;

  const shankhaShell = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.48, 14),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );
  shankhaShell.position.set(-1.58, 1.32, 0.22);
  shankhaShell.rotation.z = 0.4;

  const lowerRightArm = new THREE.Mesh(armGeo, cosmicSilhouetteMat);
  lowerRightArm.position.set(1.12, -0.35, 0.12);
  lowerRightArm.rotation.z = 0.45;
  const lowerLeftArm = new THREE.Mesh(armGeo, cosmicSilhouetteMat);
  lowerLeftArm.position.set(-1.12, -0.35, 0.12);
  lowerLeftArm.rotation.z = -0.45;

  titanGroup.add(upperRightArm, upperLeftArm, shankhaShell, lowerRightArm, lowerLeftArm);

  // B. Backlight Aura Halo + Volumetric God-Rays behind Lord Vishnu
  const backlightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  backlightPlane.position.set(0, 0.75, -0.95);
  titanGroup.add(backlightPlane);

  const godRaysGroup = new THREE.Group();
  godRaysGroup.position.set(0, 0.85, -0.85);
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
  const rayShapeGeo = new THREE.PlaneGeometry(0.42, 6.2);
  rayShapeGeo.translate(0, 3.1, 0);
  for (let i = 0; i < 20; i++) {
    const ray = new THREE.Mesh(rayShapeGeo, i % 2 === 0 ? rayMatGold : rayMatBlue);
    ray.rotation.z = (i / 20) * Math.PI * 2;
    ray.scale.x = 0.55 + (i % 3) * 0.4;
    godRaysGroup.add(ray);
  }
  titanGroup.add(godRaysGroup);

  // C. Foreground High-Detail Realistic Sudarshan Chakra
  const chakraGroup = new THREE.Group();
  group.add(chakraGroup);

  const chakraLight = new THREE.PointLight(0xfbbf24, 3.2, 20);
  chakraGroup.add(chakraLight);

  const chakraGlowBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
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
    emissiveIntensity: 1.85,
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

  // Outer serrated wheel
  const outerChakraHub = new THREE.Group();
  chakraGroup.add(outerChakraHub);
  outerChakraHub.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 12, 72), chakraGoldHeavyMat));
  outerChakraHub.add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 10, 64), chakraGoldHeavyMat));

  // Curved serrated blade tooth geometry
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

  // Counter-rotating 12-petal sculpted lotus ring inside the Chakra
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
    const petal = new THREE.Mesh(
      lotusPetalGeo,
      l % 2 === 0 ? chakraGoldHeavyMat : suryaCoreMat
    );
    petal.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0.03);
    petal.rotation.z = ang - Math.PI * 0.5;
    innerLotusHub.add(petal);
  }

  // Fiery plasma spark ring around Sudarshan Chakra
  const sparkCount = 96;
  const sparkPos = new Float32Array(sparkCount * 3);
  for (let s = 0; s < sparkCount; s++) {
    const a = (s / sparkCount) * Math.PI * 2;
    const rad = 1.48 + (Math.sin(s * 5.3) * 0.16);
    sparkPos[s * 3] = Math.cos(a) * rad;
    sparkPos[s * 3 + 1] = Math.sin(a) * rad;
    sparkPos[s * 3 + 2] = (Math.cos(s * 3.1) * 0.08);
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
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  chakraGroup.add(chakraSparks);

  return {
    group,
    update: ({ elapsed, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, isMobile }) => {
      cosmicSilhouetteMat.uniforms.uTime.value = elapsed;

      // Colossal Cosmic Vishnu spans deep space in the background when in 3D, nests cleanly in FIG 01 in 2D
      const titanTarget = new THREE.Vector3(
        mouse.x * 0.45,
        -mouse.y * 0.2 - 0.8,
        cameraZ - 14.5
      );
      titanGroup.position.lerpVectors(figWorldCenter, titanTarget, morph3D);
      titanGroup.scale.setScalar(lerp(0.32, isMobile ? 2.55 : 3.25, morph3D));
      titanGroup.rotation.y = lerp(0, mouse.x * 0.16, morph3D);
      titanGroup.rotation.x = lerp(0, -mouse.y * 0.08, morph3D);
      godRaysGroup.rotation.z = elapsed * 0.09 * speed;

      const auraPulse = 0.82 + Math.sin(elapsed * 1.4 * speed) * 0.14 + Math.min(0.25, scrollVel * 1.2);
      backlightPlane.scale.setScalar(auraPulse);
      rayMatGold.opacity = lerp(0.06, 0.16, morph3D) + Math.min(0.1, scrollVel * 0.8);
      rayMatBlue.opacity = lerp(0.05, 0.15, morph3D);

      // Foreground Sudarshan Chakra sits closer in depth, hovering cleanly off Vishnu's raised right hand
      const chakraTarget = new THREE.Vector3(
        lerp(0, isMobile ? 0.65 : 1.55, morph3D) + mouse.x * 0.95,
        lerp(0, 0.35, morph3D) - mouse.y * 0.48,
        cameraZ - 7.8
      );
      chakraGroup.position.lerpVectors(figWorldCenter.clone().add(new THREE.Vector3(0, 0.15, 0.22)), chakraTarget, morph3D);
      chakraGroup.scale.setScalar(lerp(0.38, isMobile ? 0.92 : 1.15, morph3D));
      chakraGroup.rotation.y = lerp(0, mouse.x * 0.35 - 0.22, morph3D);
      chakraGroup.rotation.x = lerp(0, -mouse.y * 0.22 + 0.14, morph3D);

      const spinRate = speed * (1 + Math.min(1.8, scrollVel * 6));
      outerChakraHub.rotation.z = elapsed * 2.1 * spinRate;
      innerLotusHub.rotation.z = -elapsed * 1.05 * spinRate;
      chakraSparks.rotation.z = elapsed * 2.8 * spinRate;
      chakraLight.intensity = lerp(1.2, 4.5, morph3D) + Math.sin(elapsed * 4) * 0.4;
    },
  };
}

/**
 * 2. WAKANDA VIBRANIUM SAND & RESPONSIVE BLACK PANTHER SHADOW
 * Kinetic violet vibranium sand field paired with a prowling Black Panther silhouette behind it
 * that tracks pointer gaze and pulses kinetic necklace claws on movement/scroll.
 */
export function createWakandaPantherScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  // Vibranium Sand Particle Wave Field
  const vibGeo = new THREE.PlaneGeometry(18, 13, 46, 36);
  const vibMat = new THREE.PointsMaterial({
    color: 0xc084fc,
    map: createSoftParticleTexture(64),
    size: 0.13,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const vibPoints = new THREE.Points(vibGeo, vibMat);
  group.add(vibPoints);

  // Responsive Black Panther Silhouette in the background
  const pantherGroup = new THREE.Group();
  group.add(pantherGroup);

  const pantherBackGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture(
        'rgba(192, 132, 252, 0.72)',
        'rgba(126, 34, 206, 0.28)',
        'rgba(15, 10, 30, 0.0)',
        textureSize
      ),
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  pantherBackGlow.position.set(0, 0.65, -0.75);
  pantherGroup.add(pantherBackGlow);

  const vibraniumSuitMat = new THREE.MeshStandardMaterial({
    color: 0x090812,
    emissive: 0x2e1065,
    emissiveIntensity: 0.28,
    metalness: 0.78,
    roughness: 0.26,
  });

  const pantherEyeMat = new THREE.MeshBasicMaterial({ color: 0xf5d0fe });
  const clawEnergyMat = new THREE.MeshStandardMaterial({
    color: 0xd8b4fe,
    emissive: 0xa855f7,
    emissiveIntensity: 1.4,
    metalness: 0.5,
    roughness: 0.15,
  });

  // Crouched prowling shoulders + torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 16), vibraniumSuitMat);
  torso.scale.set(1.45, 0.72, 0.85);
  torso.position.set(0, -0.35, -0.15);
  pantherGroup.add(torso);

  // Kinetic Vibranium Tooth Necklace Collar
  const collarGroup = new THREE.Group();
  collarGroup.position.set(0, 0.05, 0.35);
  const toothGeo = new THREE.ConeGeometry(0.055, 0.24, 6);
  const collarClaws: THREE.Mesh[] = [];
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.22;
    const claw = new THREE.Mesh(toothGeo, clawEnergyMat);
    claw.position.set(Math.sin(a) * 0.68, -Math.cos(a) * 0.28 + 0.12, Math.cos(a) * 0.25);
    claw.rotation.z = -a * 0.85 + Math.PI;
    collarGroup.add(claw);
    collarClaws.push(claw);
  }
  pantherGroup.add(collarGroup);

  // Articulated Panther Head (tracks pointer!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.58, 0.25);
  pantherGroup.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), vibraniumSuitMat);
  cranium.scale.set(0.92, 1.05, 1.08);
  headPivot.add(cranium);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 8), vibraniumSuitMat);
  snout.rotation.x = Math.PI * 0.55;
  snout.position.set(0, -0.12, 0.36);
  headPivot.add(snout);

  // Pointed Wakandan Panther Ears
  const earGeo = new THREE.ConeGeometry(0.14, 0.42, 6);
  const earL = new THREE.Mesh(earGeo, vibraniumSuitMat);
  earL.position.set(-0.31, 0.46, -0.04);
  earL.rotation.z = 0.28;
  earL.rotation.x = -0.12;
  const earR = new THREE.Mesh(earGeo, vibraniumSuitMat);
  earR.position.set(0.31, 0.46, -0.04);
  earR.rotation.z = -0.28;
  earR.rotation.x = -0.12;
  headPivot.add(earL, earR);

  // Glowing feline mask eye slits
  const eyeShape = new THREE.Shape();
  eyeShape.moveTo(-0.12, 0.02);
  eyeShape.lineTo(0.08, -0.04);
  eyeShape.lineTo(0.11, 0.01);
  eyeShape.lineTo(-0.06, 0.06);
  eyeShape.closePath();
  const eyeGeo = new THREE.ShapeGeometry(eyeShape);
  const eyeL = new THREE.Mesh(eyeGeo, pantherEyeMat);
  eyeL.position.set(-0.16, 0.06, 0.46);
  eyeL.rotation.y = -0.25;
  const eyeR = new THREE.Mesh(eyeGeo, pantherEyeMat);
  eyeR.scale.x = -1;
  eyeR.position.set(0.16, 0.06, 0.46);
  eyeR.rotation.y = 0.25;
  headPivot.add(eyeL, eyeR);

  // Silver-violet tribal vibranium brow stripe
  const browVein = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.012, 6, 20, Math.PI * 0.65),
    clawEnergyMat
  );
  browVein.position.set(0, 0.16, 0.34);
  browVein.rotation.z = Math.PI * 0.18;
  headPivot.add(browVein);

  // Kinetic shockwave ring from Panther's chest
  const kineticWaveMat = new THREE.MeshBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const kineticWave = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.96, 48), kineticWaveMat);
  kineticWave.position.set(0, -0.1, 0.4);
  pantherGroup.add(kineticWave);

  let energyCharge = 0;

  return {
    group,
    update: ({ elapsed, dt, morph3D, speed, mouse, scrollVel, figWorldCenter, cameraZ, isMobile }) => {
      // Sand grid transforms smoothly from compact vertical badge in 2D to wide floor wave in 3D
      vibPoints.scale.setScalar(lerp(0.22, 1.08, morph3D));
      vibPoints.position.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0, -0.22, 0)),
        new THREE.Vector3(0, -1.7, cameraZ - 9.2),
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

      // Kinetic charge spikes with pointer speed or scroll motion
      const impulse = Math.hypot(mouse.x, mouse.y) * 0.25 + scrollVel * 8.0;
      energyCharge = clamp01(lerp(energyCharge, clamp01(0.28 + impulse), dt * 4.5));

      // Black Panther prowls directly behind the Vibranium floor in 3D, nests cleanly inside FIG 01 in 2D
      const pantherTarget = new THREE.Vector3(
        mouse.x * 0.55,
        -mouse.y * 0.25 - 0.15 + Math.sin(elapsed * 1.6 * speed) * 0.08,
        cameraZ - 12.2
      );
      pantherGroup.position.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0, 0.22, 0.18)),
        pantherTarget,
        morph3D
      );
      pantherGroup.scale.setScalar(lerp(0.32, isMobile ? 1.55 : 2.15, morph3D));

      // Panther head actively tracks cursor smoothly!
      headPivot.rotation.y = lerp(mouse.x * 0.2, mouse.x * 0.42, morph3D);
      headPivot.rotation.x = lerp(-mouse.y * 0.12, -mouse.y * 0.24 + 0.08, morph3D);
      pantherGroup.rotation.z = lerp(0, -mouse.x * 0.06, morph3D);

      clawEnergyMat.emissiveIntensity = 1.0 + energyCharge * 2.5;
      const shockCycle = (elapsed * 0.65 * speed) % 1;
      kineticWave.scale.setScalar(0.5 + shockCycle * 2.8);
      kineticWaveMat.opacity = morph3D * (1 - shockCycle) * (0.25 + energyCharge * 0.55);
    },
  };
}

/**
 * 3. SONY / INSOMNIAC-STYLE SPIDER-MAN WEB-SWINGING SILHOUETTE & SKYLINE
 * Articulated human-proportioned Spider-Man rig swinging dynamically through a 3D skyline alley
 * with taut shooting web line and reactive velocity banking.
 */
export function createSpiderManScene(scene: THREE.Scene, _textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  // Subtle 2D/3D Radial Web Backdrop (stays neat in FIG 01 & expands into parallax depth)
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

  // City Skyline Silhouette Canyon (visible only during 3D flight)
  const skylineGroup = new THREE.Group();
  group.add(skylineGroup);
  const buildingMat = new THREE.MeshStandardMaterial({
    color: 0x090b16,
    emissive: 0x1e1b4b,
    emissiveIntensity: 0.25,
    metalness: 0.6,
    roughness: 0.4,
  });
  const cityBuildings: THREE.Mesh[] = [];
  for (let b = 0; b < 14; b++) {
    const side = b % 2 === 0 ? -1 : 1;
    const h = 4.5 + (b % 4) * 2.1;
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, h, 1.4), buildingMat);
    bMesh.position.set(side * (3.1 + (b % 3) * 0.9), -2.5 + h * 0.35, -3.5 - b * 1.9);
    skylineGroup.add(bMesh);
    cityBuildings.push(bMesh);
  }

  // Articulated Human-Proportioned Spider-Man Rig
  const spideyRig = new THREE.Group();
  group.add(spideyRig);

  const redSuitMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    metalness: 0.35,
    roughness: 0.26,
    clearcoat: 0.85,
  });
  const blueSuitMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.35,
    metalness: 0.45,
    roughness: 0.32,
  });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // Head + angled expressive Spider-Man lenses
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.04);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 18), redSuitMat);
  headMesh.scale.set(0.92, 1.08, 1.0);
  headGroup.add(headMesh);

  const spideyEyeShape = new THREE.Shape();
  spideyEyeShape.moveTo(-0.07, 0.03);
  spideyEyeShape.quadraticCurveTo(0.0, 0.06, 0.07, -0.02);
  spideyEyeShape.quadraticCurveTo(0.0, -0.05, -0.07, 0.03);
  const eyeMeshL = new THREE.Mesh(new THREE.ShapeGeometry(spideyEyeShape), eyeWhiteMat);
  eyeMeshL.position.set(-0.075, 0.01, 0.175);
  eyeMeshL.rotation.set(-0.1, -0.35, -0.18);
  const eyeMeshR = new THREE.Mesh(new THREE.ShapeGeometry(spideyEyeShape), eyeWhiteMat);
  eyeMeshR.scale.x = -1;
  eyeMeshR.position.set(0.075, 0.01, 0.175);
  eyeMeshR.rotation.set(-0.1, 0.35, 0.18);
  headGroup.add(eyeMeshL, eyeMeshR);
  spideyRig.add(headGroup);

  // V-shaped Torso & Waist
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.54, 14), redSuitMat);
  chest.scale.set(1.15, 1, 0.72);
  chest.position.set(0, 0.18, 0);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.24, 12), blueSuitMat);
  waist.scale.set(1.05, 1, 0.72);
  waist.position.set(0, -0.16, 0);
  spideyRig.add(chest, waist);

  // Arms (Right shoots web, Left trails heroically)
  const limbGeo = new THREE.CylinderGeometry(0.058, 0.048, 0.42, 10);
  limbGeo.translate(0, -0.21, 0);

  const rightArmShoulder = new THREE.Group();
  rightArmShoulder.position.set(0.26, 0.38, 0.02);
  const rUpper = new THREE.Mesh(limbGeo, redSuitMat);
  const rForearmPivot = new THREE.Group();
  rForearmPivot.position.set(0, -0.4, 0);
  const rForearm = new THREE.Mesh(limbGeo, redSuitMat);
  const rHandAnchor = new THREE.Object3D();
  rHandAnchor.position.set(0, -0.42, 0);
  rForearmPivot.add(rForearm, rHandAnchor);
  rightArmShoulder.add(rUpper, rForearmPivot);
  spideyRig.add(rightArmShoulder);

  const leftArmShoulder = new THREE.Group();
  leftArmShoulder.position.set(-0.26, 0.38, 0.02);
  const lUpper = new THREE.Mesh(limbGeo, redSuitMat);
  const lForearmPivot = new THREE.Group();
  lForearmPivot.position.set(0, -0.4, 0);
  const lForearm = new THREE.Mesh(limbGeo, redSuitMat);
  lForearmPivot.add(lForearm);
  leftArmShoulder.add(lUpper, lForearmPivot);
  spideyRig.add(leftArmShoulder);

  // Legs (Authentic tucked front knee + trailing rear leg)
  const legGeo = new THREE.CylinderGeometry(0.075, 0.055, 0.48, 10);
  legGeo.translate(0, -0.24, 0);

  const leftHip = new THREE.Group();
  leftHip.position.set(-0.11, -0.25, 0);
  const lThigh = new THREE.Mesh(legGeo, blueSuitMat);
  const lKneePivot = new THREE.Group();
  lKneePivot.position.set(0, -0.46, 0);
  const lShin = new THREE.Mesh(legGeo, redSuitMat);
  lKneePivot.add(lShin);
  leftHip.add(lThigh, lKneePivot);
  spideyRig.add(leftHip);

  const rightHip = new THREE.Group();
  rightHip.position.set(0.11, -0.25, 0);
  const rThigh = new THREE.Mesh(legGeo, blueSuitMat);
  const rKneePivot = new THREE.Group();
  rKneePivot.position.set(0, -0.46, 0);
  const rShin = new THREE.Mesh(legGeo, redSuitMat);
  rKneePivot.add(rShin);
  rightHip.add(rThigh, rKneePivot);
  spideyRig.add(rightHip);

  // Taut Glowing 3D Web Line (hand -> upper sky anchor)
  const webPts = new Float32Array(6);
  const webLineGeo = new THREE.BufferGeometry();
  webLineGeo.setAttribute('position', new THREE.BufferAttribute(webPts, 3));
  const tautWebLine = new THREE.Line(
    webLineGeo,
    new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.92 })
  );
  group.add(tautWebLine);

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
      cityBuildings.forEach((bMesh, idx) => {
        const zRush = ((elapsed * 4.2 * speed + idx * 1.9) % 26) - 24;
        bMesh.position.z = zRush;
      });

      // Dynamic Insomniac pendulum arc
      const swingTheta = Math.sin(elapsed * 1.45 * speed) * 1.05;
      const swingY = -Math.cos(swingTheta * 0.7) * 0.75 + 0.55;
      const swingX = Math.sin(swingTheta) * 1.65;

      const figAnchor = figWorldCenter.clone().add(new THREE.Vector3(0, -0.1, 0.22));
      const worldSwingPos = new THREE.Vector3(
        swingX * morph3D + mouse.x * 0.75,
        swingY * morph3D - mouse.y * 0.32,
        cameraZ - 7.4 + Math.cos(elapsed * 1.45 * speed) * 0.45 * morph3D
      );
      spideyRig.position.lerpVectors(figAnchor, worldSwingPos, morph3D);
      spideyRig.scale.setScalar(lerp(0.45, 1.28, morph3D));

      // Bank into turn dynamically
      const angularVel = Math.cos(elapsed * 1.45 * speed);
      spideyRig.rotation.z = lerp(-0.12, -swingTheta * 0.38 - angularVel * 0.16, morph3D);
      spideyRig.rotation.y = lerp(0.18, mouse.x * 0.35 + angularVel * 0.32, morph3D);
      spideyRig.rotation.x = lerp(0, 0.36 + Math.abs(angularVel) * 0.22, morph3D);

      // Athletic pose animation: right arm reaching up toward web anchor, left arm sweeping back
      rightArmShoulder.rotation.set(-2.65, 0.15, -0.22);
      rForearmPivot.rotation.set(-0.32, 0, 0);
      leftArmShoulder.rotation.set(0.85 + Math.sin(elapsed * 2.2) * 0.15, 0, 0.35);
      lForearmPivot.rotation.set(-0.45, 0, 0);

      // Tucked front knee + trailing extended leg
      leftHip.rotation.set(-1.15 - Math.sin(elapsed * 1.8) * 0.14, 0.1, -0.12);
      lKneePivot.rotation.set(1.55, 0, 0);
      rightHip.rotation.set(0.55 + Math.cos(elapsed * 1.8) * 0.15, -0.1, 0.12);
      rKneePivot.rotation.set(0.48, 0, 0);

      // Update taut web line from Spider-Man's raised web-shooter hand to overhead anchor
      spideyRig.updateMatrixWorld(true);
      rHandAnchor.getWorldPosition(handWorld);
      anchorWorld.lerpVectors(
        figWorldCenter.clone().add(new THREE.Vector3(0.4, 1.15, 0)),
        new THREE.Vector3(swingX * 0.35 + 1.4, 4.4, cameraZ - 8.5),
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
 * 4. IRON MAN MARK-85 ARMOR BUST & JARVIS HOLOGRAPHIC HUD
 * Metallic crimson-gold helmet/chestplate silhouette with glowing inverted Arc Reactor,
 * dual repulsor gauntlets, and responsive multi-axis Jarvis HUD rings.
 */
export function createIronManScene(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const armorGroup = new THREE.Group();
  group.add(armorGroup);

  const hotRodRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    emissive: 0x450a0a,
    emissiveIntensity: 0.25,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const titaniumGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    emissive: 0x78350f,
    emissiveIntensity: 0.22,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 0.9,
  });
  const arcCyanMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const arcRingMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.65,
  });

  // Armored Torso, Neck Collar & Sculpted Pauldron Shoulders
  const chestPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 0.92, 20), hotRodRedMat);
  chestPlate.scale.set(1.22, 1, 0.72);
  chestPlate.position.set(0, -0.32, 0);
  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.24, 16), hotRodRedMat);
  collarRing.position.set(0, 0.2, 0.02);
  const waistGoldPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.39, 0.26, 18), titaniumGoldMat);
  waistGoldPlate.scale.set(1.18, 1, 0.74);
  waistGoldPlate.position.set(0, -0.68, 0);
  armorGroup.add(chestPlate, collarRing, waistGoldPlate);

  const goldShoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), hotRodRedMat);
  goldShoulderL.scale.set(1.15, 0.9, 1.0);
  goldShoulderL.position.set(-0.76, 0.02, 0.02);
  const goldShoulderTrimL = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 24), titaniumGoldMat);
  goldShoulderTrimL.rotation.y = Math.PI * 0.5;
  goldShoulderL.add(goldShoulderTrimL);
  const goldShoulderR = goldShoulderL.clone();
  goldShoulderR.position.x = 0.76;
  armorGroup.add(goldShoulderL, goldShoulderR);

  // Sculpted Mark-85 Helmet + Tapered Gold Faceplate + Cyan Eye Slits
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 22), hotRodRedMat);
  helmet.scale.set(0.86, 1.08, 0.96);
  helmet.position.set(0, 0.52, 0.03);
  armorGroup.add(helmet);

  const faceShape = new THREE.Shape();
  faceShape.moveTo(-0.15, 0.19);
  faceShape.lineTo(0.15, 0.19);
  faceShape.lineTo(0.17, 0.03);
  faceShape.lineTo(0.11, -0.2);
  faceShape.lineTo(-0.11, -0.2);
  faceShape.lineTo(-0.17, 0.03);
  faceShape.closePath();
  const faceplateGeo = new THREE.ExtrudeGeometry(faceShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.02,
  });
  const faceplate = new THREE.Mesh(faceplateGeo, titaniumGoldMat);
  faceplate.position.set(0, 0.51, 0.25);
  armorGroup.add(faceplate);

  const slitGeo = new THREE.BoxGeometry(0.105, 0.032, 0.05);
  const eyeSlitL = new THREE.Mesh(slitGeo, arcCyanMat);
  eyeSlitL.position.set(-0.082, 0.56, 0.355);
  eyeSlitL.rotation.z = -0.16;
  const eyeSlitR = new THREE.Mesh(slitGeo, arcCyanMat);
  eyeSlitR.position.set(0.082, 0.56, 0.355);
  eyeSlitR.rotation.z = 0.16;
  armorGroup.add(eyeSlitL, eyeSlitR);

  // Chest Arc Reactor Core + Radial Glow Sprite (positioned cleanly proud of torso surface)
  const arcBezel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 12, 36), titaniumGoldMat);
  arcBezel.position.set(0, -0.18, 0.49);
  const arcPlasmaRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.026, 10, 32), arcRingMat);
  arcPlasmaRing.position.set(0, -0.18, 0.51);
  const arcCore = new THREE.Mesh(new THREE.CircleGeometry(0.105, 6), arcCyanMat);
  arcCore.position.set(0, -0.18, 0.52);

  const arcGlowTex = createRadialGlowTexture(
    'rgba(224, 242, 254, 0.98)',
    'rgba(56, 189, 248, 0.62)',
    'rgba(14, 165, 233, 0.0)',
    textureSize
  );
  const arcGlowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.75),
    new THREE.MeshBasicMaterial({
      map: arcGlowTex,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  arcGlowPlane.position.set(0, -0.18, 0.54);
  armorGroup.add(arcBezel, arcPlasmaRing, arcCore, arcGlowPlane);

  // Dual Hovering Palm Repulsor Gauntlets aimed forward toward viewer
  const makeGauntlet = (side: -1 | 1) => {
    const g = new THREE.Group();
    g.position.set(side * 0.92, -0.4, 0.5);
    g.rotation.set(-0.35, side * -0.18, side * 0.25);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.42, 12), hotRodRedMat);
    arm.rotation.x = Math.PI * 0.5;
    const palmGlow = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), arcCyanMat);
    palmGlow.position.set(0, 0, 0.22);
    const palmRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 24), arcRingMat);
    palmRing.position.set(0, 0, 0.22);
    const palmHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({
        map: arcGlowTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    palmHalo.position.set(0, 0, 0.24);
    g.add(arm, palmGlow, palmRing, palmHalo);
    return g;
  };
  armorGroup.add(makeGauntlet(-1), makeGauntlet(1));

  // Jarvis Holographic HUD Gyroscope Rings
  const hudRings: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.18 + k * 0.34, 0.015, 8, 64),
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
      group.scale.setScalar(lerp(0.45, 1.08, morph3D));
      group.position.lerpVectors(
        figWorldCenter,
        new THREE.Vector3(mouse.x * 0.9, -mouse.y * 0.4, cameraZ - 8.0),
        morph3D
      );

      armorGroup.rotation.y = lerp(0.15, mouse.x * 0.38, morph3D);
      armorGroup.rotation.x = lerp(0, -mouse.y * 0.22, morph3D);
      armorGroup.position.y = Math.sin(elapsed * 1.6 * speed) * 0.08 * morph3D;

      const repulse = 1 + Math.sin(elapsed * 5 * speed) * 0.14 + Math.min(0.35, scrollVel * 1.5);
      arcGlowPlane.scale.setScalar(repulse);
      arcRingMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 4 * speed) * 0.45;

      hudRings.forEach((ring, k) => {
        ring.position.z = lerp(0, (k - 1.5) * 0.52, morph3D);
        ring.rotation.x = lerp(0, Math.sin(elapsed * 0.65 + k) * 0.42 + mouse.y * 0.25, morph3D);
        ring.rotation.y = lerp(0, Math.cos(elapsed * 0.55 + k) * 0.42 + mouse.x * 0.25, morph3D);
        ring.rotation.z = elapsed * (k % 2 === 0 ? 0.72 : -0.95) * speed;
      });
    },
  };
}
