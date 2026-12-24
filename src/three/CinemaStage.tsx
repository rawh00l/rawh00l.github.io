import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SceneConfig } from '../data/sceneConfig';

interface CinemaStageProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeReelIndex: number;
  is2DPreviewOverride: boolean;
  sceneConfig: SceneConfig;
}

interface AircraftRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  propeller: THREE.Group;
  propDisc: THREE.Mesh;
  wireframeOverlay: THREE.LineSegments;
  wingtipLeftAnchor: THREE.Object3D;
  wingtipRightAnchor: THREE.Object3D;
  trailLeft: THREE.Line;
  trailRight: THREE.Line;
  trailLeftPos: Float32Array;
  trailRightPos: Float32Array;
  baseOffset: THREE.Vector3;
  phase: number;
  prevPos: THREE.Vector3;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildFighterPlane(
  accentHex: number,
  parentGroup: THREE.Group,
  offset: THREE.Vector3,
  phase: number
): AircraftRig {
  const root = new THREE.Group();
  root.rotation.order = 'YXZ';
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x38414f,
    metalness: 0.82,
    roughness: 0.28,
  });

  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0x5c6775,
    metalness: 0.7,
    roughness: 0.36,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.24,
    metalness: 0.55,
    roughness: 0.26,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x181b22,
    metalness: 0.85,
    roughness: 0.32,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9cecff,
    emissive: 0x134957,
    emissiveIntensity: 0.28,
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.82,
  });

  const fuselageProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -1.85),
    new THREE.Vector2(0.055, -1.65),
    new THREE.Vector2(0.11, -1.1),
    new THREE.Vector2(0.175, -0.4),
    new THREE.Vector2(0.215, 0.15),
    new THREE.Vector2(0.205, 0.65),
    new THREE.Vector2(0.185, 1.02),
    new THREE.Vector2(0.145, 1.24),
    new THREE.Vector2(0.01, 1.26),
  ];
  const fuselageGeo = new THREE.LatheGeometry(fuselageProfile, 24);
  fuselageGeo.rotateX(Math.PI / 2);
  fuselageGeo.scale(0.86, 1.06, 1.0);
  const fuselage = new THREE.Mesh(fuselageGeo, hullMat);
  bodyGroup.add(fuselage);

  const scoopGeo = new THREE.BoxGeometry(0.16, 0.13, 0.56);
  const scoop = new THREE.Mesh(scoopGeo, bellyMat);
  scoop.position.set(0, -0.19, 0.02);
  bodyGroup.add(scoop);

  const chinIntakeGeo = new THREE.BoxGeometry(0.11, 0.09, 0.24);
  const chinIntake = new THREE.Mesh(chinIntakeGeo, darkMetalMat);
  chinIntake.position.set(0, -0.15, 0.88);
  bodyGroup.add(chinIntake);

  const exhaustGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.06, 6);
  exhaustGeo.rotateZ(Math.PI / 2.6);
  for (let s = 0; s < 5; s++) {
    const zPos = 0.55 + s * 0.1;
    const exL = new THREE.Mesh(exhaustGeo, darkMetalMat);
    exL.position.set(-0.18, 0.03, zPos);
    const exR = new THREE.Mesh(exhaustGeo, darkMetalMat);
    exR.position.set(0.18, 0.03, zPos);
    exR.rotation.z = -Math.PI / 2.6;
    bodyGroup.add(exL, exR);
  }

  const spinnerGeo = new THREE.ConeGeometry(0.145, 0.38, 22);
  spinnerGeo.rotateX(Math.PI / 2);
  const spinner = new THREE.Mesh(spinnerGeo, trimMat);
  spinner.position.set(0, 0, 1.42);
  bodyGroup.add(spinner);

  const makeHalfWing = (side: 1 | -1) => {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.14, -0.05, 0.28);
    wingPivot.rotation.z = side * 0.095;

    const shape = new THREE.Shape();
    if (side === 1) {
      shape.moveTo(0, 0.36);
      shape.quadraticCurveTo(0.85, 0.36, 1.65, 0.12);
      shape.quadraticCurveTo(1.86, 0.02, 1.76, -0.14);
      shape.quadraticCurveTo(1.05, -0.32, 0, -0.32);
      shape.closePath();
    } else {
      shape.moveTo(0, 0.36);
      shape.quadraticCurveTo(-0.85, 0.36, -1.65, 0.12);
      shape.quadraticCurveTo(-1.86, 0.02, -1.76, -0.14);
      shape.quadraticCurveTo(-1.05, -0.32, 0, -0.32);
      shape.closePath();
    }

    const wGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.016,
    });
    wGeo.rotateX(Math.PI / 2);
    const wingMesh = new THREE.Mesh(wGeo, hullMat);
    wingPivot.add(wingMesh);

    const stripeGeo = new THREE.BoxGeometry(0.18, 0.078, 0.42);
    const stripe = new THREE.Mesh(stripeGeo, trimMat);
    stripe.position.set(side * 0.72, -0.01, -0.02);
    wingPivot.add(stripe);

    const roundelGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.082, 18);
    const roundel = new THREE.Mesh(roundelGeo, trimMat);
    roundel.position.set(side * 1.15, -0.01, -0.02);
    wingPivot.add(roundel);

    const gunGeo = new THREE.CylinderGeometry(0.012, 0.015, 0.34, 8);
    gunGeo.rotateX(Math.PI / 2);
    const gun = new THREE.Mesh(gunGeo, darkMetalMat);
    gun.position.set(side * 0.92, -0.02, 0.38);
    wingPivot.add(gun);

    const navGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const navMat = new THREE.MeshBasicMaterial({
      color: side === -1 ? 0xff4d4f : 0x38d996,
    });
    const navLight = new THREE.Mesh(navGeo, navMat);
    navLight.position.set(side * 1.78, 0.0, -0.02);
    wingPivot.add(navLight);

    bodyGroup.add(wingPivot);
    return { wingPivot, wGeo };
  };

  const rightWing = makeHalfWing(1);
  const leftWing = makeHalfWing(-1);

  const wingtipLeftAnchor = new THREE.Object3D();
  wingtipLeftAnchor.position.set(-1.78, 0.0, -0.1);
  leftWing.wingPivot.add(wingtipLeftAnchor);

  const wingtipRightAnchor = new THREE.Object3D();
  wingtipRightAnchor.position.set(1.78, 0.0, -0.1);
  rightWing.wingPivot.add(wingtipRightAnchor);

  const hTailShape = new THREE.Shape();
  hTailShape.moveTo(-0.68, -0.04);
  hTailShape.quadraticCurveTo(-0.42, 0.16, 0, 0.16);
  hTailShape.quadraticCurveTo(0.42, 0.16, 0.68, -0.04);
  hTailShape.quadraticCurveTo(0.42, -0.16, 0, -0.14);
  hTailShape.quadraticCurveTo(-0.42, -0.16, -0.68, -0.04);
  const hTailGeo = new THREE.ExtrudeGeometry(hTailShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  hTailGeo.rotateX(Math.PI / 2);
  const hTail = new THREE.Mesh(hTailGeo, hullMat);
  hTail.position.set(0, 0.04, -1.52);
  bodyGroup.add(hTail);

  const vFinShape = new THREE.Shape();
  vFinShape.moveTo(0, 0);
  vFinShape.lineTo(0.46, 0);
  vFinShape.quadraticCurveTo(0.44, 0.44, 0.16, 0.54);
  vFinShape.quadraticCurveTo(0.04, 0.46, 0, 0.14);
  const vFinGeo = new THREE.ExtrudeGeometry(vFinShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  vFinGeo.rotateY(Math.PI / 2);
  const vFin = new THREE.Mesh(vFinGeo, trimMat);
  vFin.position.set(-0.014, 0.06, -1.78);
  bodyGroup.add(vFin);

  const tailWheelGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10);
  tailWheelGeo.rotateZ(Math.PI / 2);
  const tailWheel = new THREE.Mesh(tailWheelGeo, darkMetalMat);
  tailWheel.position.set(0, -0.12, -1.58);
  bodyGroup.add(tailWheel);

  const canopyGeo = new THREE.SphereGeometry(0.145, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  canopyGeo.scale(0.84, 0.88, 2.55);
  const canopy = new THREE.Mesh(canopyGeo, glassMat);
  canopy.position.set(0, 0.15, -0.02);
  bodyGroup.add(canopy);

  for (const zRib of [0.14, -0.06, -0.24]) {
    const ribGeo = new THREE.TorusGeometry(0.125, 0.01, 6, 16, Math.PI);
    const rib = new THREE.Mesh(ribGeo, darkMetalMat);
    rib.position.set(0, 0.16, zRib);
    bodyGroup.add(rib);
  }

  const mastGeo = new THREE.CylinderGeometry(0.006, 0.011, 0.24, 6);
  const mast = new THREE.Mesh(mastGeo, darkMetalMat);
  mast.position.set(0, 0.24, -0.48);
  mast.rotation.x = -0.22;
  bodyGroup.add(mast);

  const propeller = new THREE.Group();
  propeller.position.set(0, 0, 1.38);
  const bladeGeo = new THREE.BoxGeometry(0.056, 0.64, 0.012);
  const tipGeo = new THREE.BoxGeometry(0.058, 0.08, 0.014);
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, emissive: 0xf5b942, emissiveIntensity: 0.2 });
  for (let i = 0; i < 3; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.z = (i * Math.PI * 2) / 3;
    const blade = new THREE.Mesh(bladeGeo, darkMetalMat);
    blade.position.y = 0.31;
    blade.rotation.y = 0.28;
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.y = 0.59;
    tip.rotation.y = 0.28;
    bladeWrap.add(blade, tip);
    propeller.add(bladeWrap);
  }
  bodyGroup.add(propeller);

  const propDiscGeo = new THREE.RingGeometry(0.08, 0.63, 32);
  const propDiscMat = new THREE.MeshBasicMaterial({
    color: 0xe8edf5,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const propDisc = new THREE.Mesh(propDiscGeo, propDiscMat);
  propDisc.position.set(0, 0, 1.39);
  bodyGroup.add(propDisc);

  const blueprintMat = new THREE.LineBasicMaterial({
    color: 0x9be7ff,
    transparent: true,
    opacity: 0.92,
  });
  const wireframeOverlay = new THREE.LineSegments(new THREE.EdgesGeometry(fuselageGeo, 20), blueprintMat);
  bodyGroup.add(wireframeOverlay);

  const wingWireR = new THREE.LineSegments(new THREE.EdgesGeometry(rightWing.wGeo, 18), blueprintMat);
  rightWing.wingPivot.add(wingWireR);
  const wingWireL = new THREE.LineSegments(new THREE.EdgesGeometry(leftWing.wGeo, 18), blueprintMat);
  leftWing.wingPivot.add(wingWireL);
  const tailWire = new THREE.LineSegments(new THREE.EdgesGeometry(hTailGeo, 18), blueprintMat);
  tailWire.position.copy(hTail.position);
  bodyGroup.add(tailWire);

  const trailCount = 32;
  const createTrail = () => {
    const arr = new Float32Array(trailCount * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xdbe7f5,
      transparent: true,
      opacity: 0.0,
    });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    parentGroup.add(line);
    return { arr, line };
  };

  const tL = createTrail();
  const tR = createTrail();

  parentGroup.add(root);

  return {
    root,
    bodyGroup,
    propeller,
    propDisc,
    wireframeOverlay,
    wingtipLeftAnchor,
    wingtipRightAnchor,
    trailLeft: tL.line,
    trailRight: tR.line,
    trailLeftPos: tL.arr,
    trailRightPos: tR.arr,
    baseOffset: offset,
    phase,
    prevPos: new THREE.Vector3(),
  };
}

export function CinemaStage({
  scrollProgressRef,
  activeReelIndex,
  is2DPreviewOverride,
  sceneConfig,
}: CinemaStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeReelRef = useRef(activeReelIndex);
  const override2DRef = useRef(is2DPreviewOverride);
  const configRef = useRef<SceneConfig>(sceneConfig);

  useEffect(() => {
    activeReelRef.current = activeReelIndex;
  }, [activeReelIndex]);

  useEffect(() => {
    override2DRef.current = is2DPreviewOverride;
  }, [is2DPreviewOverride]);

  useEffect(() => {
    configRef.current = sceneConfig;
  }, [sceneConfig]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x08080b, configRef.current.fogDensity);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(46, container.clientWidth / container.clientHeight, 0.1, 140);
    camera.position.set(0, 0.4, 12.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xdce6f5, 0.62);
    scene.add(ambient);

    const projectorKey = new THREE.SpotLight(configRef.current.keyLightColor, 68, 65, Math.PI / 4, 0.65, 1.2);
    projectorKey.position.set(2, 10, 14);
    scene.add(projectorKey);
    scene.add(projectorKey.target);

    const rimLight = new THREE.DirectionalLight(configRef.current.rimLightColor, 2.4);
    rimLight.position.set(-9, 5, -5);
    scene.add(rimLight);

    const warmUnder = new THREE.PointLight(0xff9248, 12, 30);
    warmUnder.position.set(3, -3.5, 4);
    scene.add(warmUnder);

    // Volumetric Projector Cones
    const beamGroup = new THREE.Group();
    const coneGeo = new THREE.ConeGeometry(6.4, 28, 36, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: configRef.current.keyLightColor,
      transparent: true,
      opacity: 0.032,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamMain = new THREE.Mesh(coneGeo, coneMat);
    beamMain.position.set(0, 4.5, 2.0);
    beamMain.rotation.x = Math.PI * 0.58;
    beamGroup.add(beamMain);

    const innerConeGeo = new THREE.ConeGeometry(3.1, 26, 32, 1, true);
    const innerConeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.025,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beamInner = new THREE.Mesh(innerConeGeo, innerConeMat);
    beamInner.position.set(0, 4.5, 2.0);
    beamInner.rotation.x = Math.PI * 0.58;
    beamGroup.add(beamInner);
    scene.add(beamGroup);

    // Configurable Particle Field (up to 1200 particles via drawRange)
    const maxParticles = 1200;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(maxParticles * 3);
    const pCol = new Float32Array(maxParticles * 3);
    const pSeeds = new Float32Array(maxParticles);
    const colA = new THREE.Color(configRef.current.particleColorA);
    const colB = new THREE.Color(configRef.current.particleColorB);
    for (let i = 0; i < maxParticles; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 34;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 58 - 10;
      pSeeds[i] = Math.random();
      const c = pSeeds[i] > 0.35 ? colA : colB;
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    pGeo.setDrawRange(0, configRef.current.particleCount);
    const pMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.66,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Act II Illuminated Runway Grid
    const runwayGroup = new THREE.Group();
    const gridHelper = new THREE.GridHelper(48, 36, 0xf5b942, 0x1a2638);
    gridHelper.position.y = -3.4;
    gridHelper.position.z = -12;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.0;
    runwayGroup.add(gridHelper);

    const beaconGeo = new THREE.BoxGeometry(0.14, 0.05, 0.6);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf5b942, transparent: true, opacity: 0.0 });
    for (let i = 0; i < 12; i++) {
      const l = new THREE.Mesh(beaconGeo, beaconMat);
      l.position.set(-2.4, -3.35, -i * 2.4 + 2);
      const r = new THREE.Mesh(beaconGeo, beaconMat);
      r.position.set(2.4, -3.35, -i * 2.4 + 2);
      runwayGroup.add(l, r);
    }
    scene.add(runwayGroup);

    // Act III 3D Film Frames Arc
    const filmFramesGroup = new THREE.Group();
    const filmFrames: THREE.Mesh[] = [];
    const frameGeo = new THREE.PlaneGeometry(3.2, 1.9);
    for (let i = 0; i < 10; i++) {
      const fMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf5b942 : 0x5ce1e6,
        wireframe: true,
        transparent: true,
        opacity: 0.0,
      });
      const frameMesh = new THREE.Mesh(frameGeo, fMat);
      const angle = (i - 4.5) * 0.24;
      frameMesh.position.set(Math.sin(angle) * 7.5, Math.cos(i * 0.7) * 1.4 - 0.3, -18 - i * 2.4);
      frameMesh.rotation.y = -angle * 0.85;
      filmFramesGroup.add(frameMesh);
      filmFrames.push(frameMesh);
    }
    scene.add(filmFramesGroup);

    // Entity Group A: WWII Squadron
    const squadronGroup = new THREE.Group();
    scene.add(squadronGroup);
    const squadron: AircraftRig[] = [
      buildFighterPlane(0xf5b942, squadronGroup, new THREE.Vector3(0, 0, 0), 0),
      buildFighterPlane(0x5ce1e6, squadronGroup, new THREE.Vector3(-2.4, 0.7, -1.6), 1.4),
      buildFighterPlane(0xff8c38, squadronGroup, new THREE.Vector3(2.3, -0.65, -1.8), 2.8),
    ];

    // Entity Group B: Orbital Data Nodes (Modular alternative background!)
    const orbitalGroup = new THREE.Group();
    scene.add(orbitalGroup);
    const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const coreWire = new THREE.Mesh(
      coreGeo,
      new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.55 })
    );
    orbitalGroup.add(coreWire);
    const ringGeo = new THREE.TorusGeometry(2.1, 0.015, 8, 64);
    const orbitRingA = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    const orbitRingB = orbitRingA.clone();
    orbitRingB.rotation.x = Math.PI / 3;
    orbitRingB.rotation.y = Math.PI / 5;
    orbitalGroup.add(orbitRingA, orbitRingB);
    const satNodes: THREE.Mesh[] = [];
    const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);
    for (let s = 0; s < 6; s++) {
      const m = new THREE.Mesh(
        nodeGeo,
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.45 })
      );
      orbitalGroup.add(m);
      satNodes.push(m);
    }

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        mouse.targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let animId = 0;
    let isPaused = document.hidden;
    let lastColorSignature = '';

    const handleVisibility = () => {
      isPaused = document.hidden;
      if (!isPaused) clock.getDelta();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const worldTipL = new THREE.Vector3();
    const worldTipR = new THREE.Vector3();
    const nextPos = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (isPaused) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const cfg = configRef.current;

      // Sync theme colors, FOV, fog & particle count dynamically when Admin Studio edits config
      const sig = `${cfg.keyLightColor}|${cfg.rimLightColor}|${cfg.particleColorA}|${cfg.particleColorB}|${cfg.particleCount}|${cfg.fogDensity}|${cfg.cameraFov}|${cfg.backgroundHex}`;
      if (sig !== lastColorSignature) {
        lastColorSignature = sig;
        fog.color.set(cfg.backgroundHex);
        fog.density = cfg.fogDensity;
        if (Math.abs(camera.fov - cfg.cameraFov) > 0.1) {
          camera.fov = cfg.cameraFov;
          camera.updateProjectionMatrix();
        }
        projectorKey.color.set(cfg.keyLightColor);
        coneMat.color.set(cfg.keyLightColor);
        rimLight.color.set(cfg.rimLightColor);
        beaconMat.color.set(cfg.keyLightColor);
        pGeo.setDrawRange(0, Math.max(50, Math.min(maxParticles, cfg.particleCount)));

        const cA = new THREE.Color(cfg.particleColorA);
        const cB = new THREE.Color(cfg.particleColorB);
        const colAttr = pGeo.attributes.color as THREE.BufferAttribute;
        for (let i = 0; i < maxParticles; i++) {
          const c = pSeeds[i] > 0.35 ? cA : cB;
          colAttr.setXYZ(i, c.r, c.g, c.b);
        }
        colAttr.needsUpdate = true;
      }

      mouse.x = lerp(mouse.x, mouse.targetX, 0.06);
      mouse.y = lerp(mouse.y, mouse.targetY, 0.06);

      const p = override2DRef.current ? 0.0 : clamp01(scrollProgressRef.current);
      const morph3D = smoothstep(0.03, 0.22, p);
      const runwayFade = smoothstep(0.14, 0.26, p) * (1 - smoothstep(0.45, 0.58, p));
      const framesFade = smoothstep(0.44, 0.56, p) * (1 - smoothstep(0.78, 0.9, p));

      const camTargetX = mouse.x * 0.55 * morph3D + Math.sin(p * Math.PI * 2) * 0.55 * morph3D;
      const camTargetY = -mouse.y * 0.35 * morph3D + lerp(0.25, 0.8, morph3D) - p * 0.5;
      const camTargetZ = lerp(12.2, 8.8, morph3D) - p * 12.5;
      const camLerp = p < 0.02 ? 0.24 : 0.06;
      camera.position.x = lerp(camera.position.x, camTargetX, camLerp);
      camera.position.y = lerp(camera.position.y, camTargetY, camLerp);
      camera.position.z = lerp(camera.position.z, camTargetZ, camLerp);
      camera.lookAt(mouse.x * 0.3 * morph3D, -mouse.y * 0.2 * morph3D, camera.position.z - 12);

      beamGroup.rotation.z = Math.sin(elapsed * 0.35) * 0.06 + mouse.x * 0.04;
      beamGroup.position.z = camera.position.z - 10.5;
      coneMat.opacity = lerp(0.02, 0.045, morph3D);

      // Particle Physics (Winter Arc snowfall vs Storm vs Ambient Drift)
      const isWinter = cfg.preset === 'winter-arc' || cfg.entityMode === 'winter-squadron';
      const isStorm = cfg.preset === 'monsoon-storm';
      if (isWinter || isStorm) {
        const posAttr = pGeo.attributes.position as THREE.BufferAttribute;
        const fallSpeed = isStorm ? 8.5 * cfg.flightSpeed : 1.75 * cfg.flightSpeed;
        const windDrift = isStorm ? 1.8 : 0.45;
        for (let i = 0; i < cfg.particleCount; i++) {
          let x = posAttr.getX(i) + Math.sin(elapsed * 0.9 + pSeeds[i] * 8) * dt * windDrift;
          let y = posAttr.getY(i) - dt * fallSpeed * (0.6 + pSeeds[i] * 0.8);
          if (y < -10) y = 10;
          if (x > 17) x = -17;
          if (x < -17) x = 17;
          posAttr.setXY(i, x, y);
        }
        posAttr.needsUpdate = true;
        pMat.size = isWinter ? 0.095 : 0.07;
      } else {
        particles.rotation.y = elapsed * 0.015 * cfg.flightSpeed + mouse.x * 0.05;
        particles.rotation.x = mouse.y * 0.03;
        pMat.size = 0.065;
      }

      (gridHelper.material as THREE.Material).opacity = runwayFade * 0.4;
      beaconMat.opacity = runwayFade * 0.8;

      filmFrames.forEach((frame, idx) => {
        const isCurrent = idx === activeReelRef.current;
        const mat = frame.material as THREE.MeshBasicMaterial;
        mat.opacity = framesFade * (isCurrent ? 0.62 : 0.16);
        const targetScale = isCurrent ? 1.24 : 0.88;
        frame.scale.setScalar(lerp(frame.scale.x, targetScale, 0.08));
        frame.position.y = Math.cos(idx * 0.7 + elapsed * 0.7) * 0.35;
      });

      // Anchor 2D formation inside [data-fig-viewport="true"]
      let figWorldCenter = new THREE.Vector3(3.1, 0.5, 2.2);
      const figEl = document.querySelector('[data-fig-viewport="true"]');
      if (figEl) {
        const rect = figEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const ndcX = ((rect.left + rect.width * 0.5) / window.innerWidth) * 2 - 1;
          const ndcY = -(((rect.top + rect.height * 0.46) / window.innerHeight) * 2 - 1);
          const vec = new THREE.Vector3(ndcX, ndcY, 0.5);
          vec.unproject(camera);
          const dir = vec.sub(camera.position).normalize();
          const dist = (2.2 - camera.position.z) / dir.z;
          figWorldCenter = camera.position.clone().add(dir.multiplyScalar(dist));
        }
      }

      const showPlanes = cfg.entityMode === 'squadron' || cfg.entityMode === 'winter-squadron';
      const showOrbital = cfg.entityMode === 'orbital-nodes';
      squadronGroup.visible = showPlanes;
      orbitalGroup.visible = showOrbital;

      if (showOrbital) {
        const orbScale = lerp(0.55, 1.0, morph3D);
        orbitalGroup.scale.setScalar(orbScale);
        orbitalGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(mouse.x * 1.1, -mouse.y * 0.6, camera.position.z - 8.5),
          morph3D
        );
        coreWire.rotation.y = elapsed * 0.4 * cfg.flightSpeed;
        coreWire.rotation.x = elapsed * 0.25 * cfg.flightSpeed;
        orbitRingA.rotation.z = elapsed * 0.5 * cfg.flightSpeed;
        orbitRingB.rotation.z = -elapsed * 0.35 * cfg.flightSpeed;
        satNodes.forEach((n, idx) => {
          const a = elapsed * (0.6 + idx * 0.1) * cfg.flightSpeed + idx * ((Math.PI * 2) / 6);
          n.position.set(Math.cos(a) * 2.1, Math.sin(a * 1.3) * 0.85, Math.sin(a) * 2.1);
        });
      }

      if (showPlanes) {
        const t = elapsed * cfg.flightSpeed;
        squadron.forEach((plane, i) => {
          const localMorph = smoothstep(0.02 + i * 0.025, 0.18 + i * 0.03, p);

          const baseScale2D = 0.45;
          const thickness = lerp(0.08, 1.0, localMorph);
          plane.bodyGroup.scale.set(
            lerp(baseScale2D, 1.0, localMorph),
            thickness,
            lerp(baseScale2D, 1.0, localMorph)
          );

          (plane.wireframeOverlay.material as THREE.LineBasicMaterial).opacity = lerp(0.92, 0.05, localMorph);

          const propSpeed = lerp(0.025, 0.68, localMorph) * cfg.flightSpeed;
          plane.propeller.rotation.z += propSpeed;
          (plane.propDisc.material as THREE.MeshBasicMaterial).opacity = lerp(0.0, 0.24, localMorph);

          const formation2DX = i === 0 ? 0.0 : i === 1 ? -0.82 : 0.82;
          const formation2DY = i === 0 ? 0.22 : i === 1 ? -0.28 : -0.32;
          const pos2D = new THREE.Vector3(
            figWorldCenter.x + formation2DX,
            figWorldCenter.y + formation2DY + Math.sin(t * 1.3 + plane.phase) * 0.035,
            2.2 - i * 0.1
          );

          const diveArc = Math.sin(smoothstep(0.05, 0.32, p) * Math.PI);
          const runwayCruise = smoothstep(0.2, 0.36, p);
          const victoryClimb = smoothstep(0.76, 1.0, p);

          const swayX = Math.sin(t * 0.78 + plane.phase) * 0.65 + Math.sin(t * 1.9 + plane.phase) * 0.08;
          const swayY = Math.cos(t * 1.05 + plane.phase) * 0.26 + Math.sin(t * 2.4 + plane.phase) * 0.04;

          const pos3D = new THREE.Vector3(
            plane.baseOffset.x * 1.28 - diveArc * 2.1 + swayX + mouse.x * 0.85,
            lerp(0.25, -1.5, runwayCruise) + diveArc * 1.35 + victoryClimb * 7.6 + swayY - mouse.y * 0.55,
            camera.position.z - 8.6 + plane.baseOffset.z * 1.15 - victoryClimb * 7.5
          );

          nextPos.lerpVectors(pos2D, pos3D, localMorph);
          const vx = nextPos.x - plane.prevPos.x;
          const vy = nextPos.y - plane.prevPos.y;
          plane.prevPos.copy(nextPos);
          plane.root.position.copy(nextPos);

          const rot2DX = -Math.PI / 2;
          const rot2DY = 0.18;
          const rot2DZ = -0.32;

          const dynamicBank = clamp01(Math.abs(vx * 8)) * Math.sign(-vx) * 0.45;
          const bankRoll =
            -diveArc * 0.58 +
            Math.sin(t * 0.78 + plane.phase) * 0.18 +
            dynamicBank -
            mouse.x * 0.28;
          const pitch = -diveArc * 0.24 + victoryClimb * 0.44 + vy * 1.6 + mouse.y * 0.16;
          const yaw = Math.PI + Math.sin(t * 0.48 + plane.phase) * 0.1 + vx * 0.8;

          plane.root.rotation.x = lerp(rot2DX, pitch, localMorph);
          plane.root.rotation.y = lerp(rot2DY, yaw, localMorph);
          plane.root.rotation.z = lerp(rot2DZ, bankRoll, localMorph);

          plane.root.updateMatrixWorld(true);
          plane.wingtipLeftAnchor.getWorldPosition(worldTipL);
          plane.wingtipRightAnchor.getWorldPosition(worldTipR);

          const trailColor = isWinter ? 0xbae6fd : 0xdbe7f5;
          (plane.trailLeft.material as THREE.LineBasicMaterial).color.setHex(trailColor);
          (plane.trailRight.material as THREE.LineBasicMaterial).color.setHex(trailColor);

          const updateRibbon = (arr: Float32Array, tip: THREE.Vector3, line: THREE.Line) => {
            if (localMorph < 0.05) {
              for (let k = 0; k < arr.length / 3; k++) {
                arr[k * 3] = tip.x;
                arr[k * 3 + 1] = tip.y;
                arr[k * 3 + 2] = tip.z;
              }
              (line.material as THREE.LineBasicMaterial).opacity = 0;
            } else {
              for (let k = arr.length / 3 - 1; k > 0; k--) {
                arr[k * 3] = arr[(k - 1) * 3];
                arr[k * 3 + 1] = arr[(k - 1) * 3 + 1];
                arr[k * 3 + 2] = arr[(k - 1) * 3 + 2] - 0.02;
              }
              arr[0] = tip.x;
              arr[1] = tip.y;
              arr[2] = tip.z;
              (line.material as THREE.LineBasicMaterial).opacity =
                localMorph * (1 - victoryClimb * 0.72) * cfg.trailOpacity;
            }
            line.geometry.attributes.position.needsUpdate = true;
          };

          updateRibbon(plane.trailLeftPos, worldTipL, plane.trailLeft);
          updateRibbon(plane.trailRightPos, worldTipR, plane.trailRight);
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    />
  );
}
