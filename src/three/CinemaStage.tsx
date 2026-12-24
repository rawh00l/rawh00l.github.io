import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SceneConfig } from '../data/sceneConfig';
import { AdaptiveFpsController, detectDeviceProfile } from '../utils/devicePerformance';
import {
  createGrootBarkTexture,
  createNorseRunicMandalaTexture,
  createPlanetTexture,
  createRadialGlowTexture,
  createSoftParticleTexture,
  createSolarPanelTexture,
  createUruMetalTexture,
} from './proceduralTextures';
import {
  createIronManScene,
  createSpiderManScene,
  createVishnuCosmicScene,
  createWakandaPantherScene,
} from './heroScenes';
import { createDetailedSolarSystem, createSeasonalOverlaySystem } from './cosmicScenes';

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

    const initialProfile = detectDeviceProfile(configRef.current.qualityMode || 'auto');
    const isMobileViewport = initialProfile.isMobile;
    const renderer = new THREE.WebGLRenderer({
      antialias: initialProfile.antialias,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const deviceProfile = detectDeviceProfile(configRef.current.qualityMode || 'auto', renderer.getContext());
    const adaptiveFps = new AdaptiveFpsController(deviceProfile);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(adaptiveFps.currentDpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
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
      pPos[i * 3] = (Math.random() - 0.5) * 48;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 28;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 68 - 12;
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
      size: 0.095,
      map: createSoftParticleTexture(64),
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const seasonalOverlaySystem = createSeasonalOverlaySystem(scene);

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

    // Entity Group B: Realistic Neural Data Orbit (Earth Core + Synaptic Beams + 3D Telemetry Satellites)
    const orbitalGroup = new THREE.Group();
    scene.add(orbitalGroup);

    const earthDataTex = createPlanetTexture('earth', Math.min(deviceProfile.textureSize, 512));
    const coreEarth = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshPhysicalMaterial({
        map: earthDataTex,
        roughness: 0.42,
        metalness: 0.12,
        clearcoat: 0.45,
      })
    );
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.16, 2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.24 })
    );
    const coreAtmo = new THREE.Mesh(
      new THREE.SphereGeometry(1.06, 28, 28),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    orbitalGroup.add(coreEarth, coreWire, coreAtmo);

    const orbitRingA = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.014, 8, 84),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 })
    );
    orbitRingA.rotation.x = Math.PI * 0.45;
    const orbitRingB = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.014, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.34 })
    );
    orbitRingB.rotation.x = Math.PI / 3;
    orbitRingB.rotation.y = Math.PI / 5;
    orbitalGroup.add(orbitRingA, orbitRingB);

    // Synaptic Data-Relay Beams linking satellites to Earth core & peer satellites
    const synapticSegCount = 14; // 7 satellites to core + 7 satellite-to-satellite links
    const synapticPos = new Float32Array(synapticSegCount * 6);
    const synapticGeo = new THREE.BufferGeometry();
    synapticGeo.setAttribute('position', new THREE.BufferAttribute(synapticPos, 3));
    const synapticLines = new THREE.LineSegments(
      synapticGeo,
      new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
      })
    );
    orbitalGroup.add(synapticLines);

    // Real 3D Telemetry Satellites (Kapton gold bus + textured photovoltaic wings + parabolic dish + blinking beacon)
    const satNodes: { root: THREE.Group; radius: number; tilt: number; speed: number; phase: number }[] = [];
    const solarTex = createSolarPanelTexture(128);
    const kaptonGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.92,
      roughness: 0.24,
    });
    const solarWingMat = new THREE.MeshStandardMaterial({
      map: solarTex,
      metalness: 0.55,
      roughness: 0.2,
    });
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.22,
      side: THREE.DoubleSide,
    });
    const satCount = 7;
    for (let s = 0; s < satCount; s++) {
      const satPod = new THREE.Group();
      const bus = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.22), kaptonGoldMat);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.16), solarWingMat);
      wingL.position.x = -0.34;
      const wingR = wingL.clone();
      wingR.position.x = 0.34;
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.08, 12, 1, true), dishMat);
      dish.rotation.x = Math.PI * 0.5;
      dish.position.z = 0.14;
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshBasicMaterial({ color: s % 2 === 0 ? 0x38bdf8 : 0xa78bfa })
      );
      beacon.position.y = 0.12;
      satPod.add(bus, wingL, wingR, dish, beacon);
      orbitalGroup.add(satPod);
      satNodes.push({
        root: satPod,
        radius: s % 2 === 0 ? 2.6 : 3.8,
        tilt: (s % 3 - 1) * 0.45,
        speed: s % 2 === 0 ? 0.58 : -0.38,
        phase: (s / satCount) * Math.PI * 2,
      });
    }

    // Entity Group C: High-Detail Procedural Planetary Solar System
    const orreryScene = createDetailedSolarSystem(scene, deviceProfile.textureSize);
    const orreryGroup = orreryScene.group;

    // Entity Group D: Topographic Cyber Wave Terrain spanning full viewport width
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);
    const waveGeo = new THREE.PlaneGeometry(30, 22, 44, 34);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    const waveSolidMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      metalness: 0.6,
      roughness: 0.35,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const waveSolidMesh = new THREE.Mesh(waveGeo, waveSolidMat);
    waveSolidMesh.position.z = -0.02;
    waveGroup.add(waveMesh, waveSolidMesh);

    // Entity Group E: Bio / Data Double Helix (Zero-Glitch Continuous Strands + Clean Vector Rungs)
    const helixGroup = new THREE.Group();
    scene.add(helixGroup);
    const helixCount = 22;
    const helixNodes: { a: THREE.Mesh; b: THREE.Mesh; bar: THREE.Mesh; y: number; phase: number }[] = [];
    const sphereBaseGeo = new THREE.SphereGeometry(0.125, 18, 18);
    const barBaseGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 10);
    barBaseGeo.rotateZ(Math.PI / 2); // aligned along X axis (unit length 1.0)

    const matHelixA = new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const matHelixB = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0e7490,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const matBar = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x334155,
      emissiveIntensity: 0.3,
      metalness: 0.6,
      roughness: 0.3,
    });

    const strandAPos = new Float32Array(helixCount * 3);
    const strandBPos = new Float32Array(helixCount * 3);
    const strandAGeo = new THREE.BufferGeometry();
    strandAGeo.setAttribute('position', new THREE.BufferAttribute(strandAPos, 3));
    const strandBGeo = new THREE.BufferGeometry();
    strandBGeo.setAttribute('position', new THREE.BufferAttribute(strandBPos, 3));

    const strandLineA = new THREE.Line(
      strandAGeo,
      new THREE.LineBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.85 })
    );
    const strandLineB = new THREE.Line(
      strandBGeo,
      new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
    );
    helixGroup.add(strandLineA, strandLineB);

    for (let h = 0; h < helixCount; h++) {
      const y = (h - (helixCount - 1) * 0.5) * 0.34;
      const a = new THREE.Mesh(sphereBaseGeo, matHelixA);
      const b = new THREE.Mesh(sphereBaseGeo, matHelixB);
      const bar = new THREE.Mesh(barBaseGeo, matBar);
      a.position.y = y;
      b.position.y = y;
      bar.position.y = y;
      helixGroup.add(a, b, bar);
      helixNodes.push({ a, b, bar, y, phase: h * 0.42 });
    }
    const _hxX = new THREE.Vector3(1, 0, 0);
    const _hxA = new THREE.Vector3();
    const _hxB = new THREE.Vector3();
    const _hxDir = new THREE.Vector3();

    // Entity Group F: Gradient Shader Aurora Borealis Curtains
    const auroraGroup = new THREE.Group();
    scene.add(auroraGroup);
    const auroraRibbons: { mesh: THREE.Mesh; geo: THREE.PlaneGeometry; offset: number; mat: THREE.ShaderMaterial }[] = [];
    const ribbonPalettes: [number, number][] = [
      [0x34d399, 0x22d3ee],
      [0x22d3ee, 0x818cf8],
      [0xa78bfa, 0x34d399],
    ];
    for (let r = 0; r < 3; r++) {
      const rGeo = new THREE.PlaneGeometry(26, 4.0, 52, 4);
      const rMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColA: { value: new THREE.Color(ribbonPalettes[r][0]) },
          uColB: { value: new THREE.Color(ribbonPalettes[r][1]) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColA;
          uniform vec3 uColB;
          varying vec2 vUv;
          void main() {
            float fade = sin(vUv.x * 3.14159) * sin(vUv.y * 3.14159);
            float curtain = 0.6 + 0.4 * sin(vUv.x * 18.0 + uTime * 1.1);
            vec3 col = mix(uColA, uColB, 0.5 + 0.5 * cos(vUv.x * 6.0 - uTime * 0.7));
            gl_FragColor = vec4(col, fade * curtain * 0.28);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.position.set(0, 1.3 + r * 0.8, -10 - r * 2.5);
      auroraGroup.add(rMesh);
      auroraRibbons.push({ mesh: rMesh, geo: rGeo, offset: r * 1.7, mat: rMat });
    }

    // Entity Group G: Doctor Strange Sling-Ring & Mirror Dimension Portal
    const portalGroup = new THREE.Group();
    scene.add(portalGroup);
    const portalRings: THREE.Mesh[] = [];
    const portalRadii = [1.55, 1.32, 1.08, 0.85];
    portalRadii.forEach((rad, idx) => {
      const rMesh = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 0.022 - idx * 0.003, 10, 64),
        new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0xff8c24 : 0xfef08a,
          transparent: true,
          opacity: 0.78,
        })
      );
      portalGroup.add(rMesh);
      portalRings.push(rMesh);
    });
    const portalMandala = new THREE.Mesh(
      new THREE.RingGeometry(1.02, 1.48, 8, 1),
      new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        wireframe: true,
        transparent: true,
        opacity: 0.5,
      })
    );
    portalGroup.add(portalMandala);
    const mirrorShards: THREE.Mesh[] = [];
    const shardGeo = new THREE.OctahedronGeometry(0.28, 0);
    for (let m = 0; m < 16; m++) {
      const shard = new THREE.Mesh(
        shardGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xffedd5,
          metalness: 0.25,
          roughness: 0.08,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.55,
        })
      );
      const ang = (m / 16) * Math.PI * 2;
      const rad = 2.6 + (m % 3) * 1.4;
      shard.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.72, (m % 3 - 1) * 1.2);
      portalGroup.add(shard);
      mirrorShards.push(shard);
    }

    // Entity Group H: Endgame Quantum Hyperspace Tunnel
    const quantumGroup = new THREE.Group();
    scene.add(quantumGroup);
    const quantumRings: THREE.Mesh[] = [];
    for (let q = 0; q < 16; q++) {
      const qMat = new THREE.MeshBasicMaterial({
        color: q % 3 === 0 ? 0xf43f5e : q % 3 === 1 ? 0x38bdf8 : 0xfbbf24,
        wireframe: q % 2 === 0,
        transparent: true,
        opacity: 0.44,
      });
      const qMesh = new THREE.Mesh(new THREE.TorusGeometry(2.65 + (q % 3) * 0.55, 0.025, 8, 42), qMat);
      qMesh.position.z = -q * 1.4;
      quantumGroup.add(qMesh);
      quantumRings.push(qMesh);
    }

    // Entity Group I: Iron Man Mark-85 Armor & Jarvis Holographic HUD
    const starkScene = createIronManScene(scene, deviceProfile.textureSize);
    const starkGroup = starkScene.group;

    // Entity Group J: Wakanda Vibranium Sand & Responsive Black Panther Shadow
    const wakandaScene = createWakandaPantherScene(scene, deviceProfile.textureSize);
    const vibraniumGroup = wakandaScene.group;

    // Entity Group K: Sony / Insomniac-Style Spider-Man Web-Swinging Silhouette
    const spiderScene = createSpiderManScene(scene, deviceProfile.textureSize);
    const spiderGroup = spiderScene.group;

    // Entity Group L: Thor Wakanda Bifrost Entry, Stormbreaker & Volumetric Golden Lightning (Iron Man Contrast)
    const thorGroup = new THREE.Group();
    scene.add(thorGroup);

    const thorFlashLight = new THREE.PointLight(0xfde047, 0, 22, 1.5);
    thorFlashLight.position.set(0, 0.3, 0.8);
    thorGroup.add(thorFlashLight);

    // A. Volumetric Bifrost Sky Pillar
    const bifrostBeamGroup = new THREE.Group();
    thorGroup.add(bifrostBeamGroup);
    const bifrostBeamInnerMat = new THREE.MeshBasicMaterial({
      color: 0xfffbeb,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bifrostBeamMidMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bifrostBeamOuterMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bifrostBeamPrismMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bifrostBeamInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.28, 15, 24, 1, true),
      bifrostBeamInnerMat
    );
    const bifrostBeamMid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.72, 15, 24, 1, true),
      bifrostBeamMidMat
    );
    const bifrostBeamOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 1.38, 15, 24, 1, true),
      bifrostBeamOuterMat
    );
    const bifrostBeamPrism = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.65, 15, 24, 1, true),
      bifrostBeamPrismMat
    );
    bifrostBeamInner.position.y = 6.1;
    bifrostBeamMid.position.y = 6.1;
    bifrostBeamOuter.position.y = 6.1;
    bifrostBeamPrism.position.y = 6.1;
    bifrostBeamGroup.add(bifrostBeamInner, bifrostBeamMid, bifrostBeamOuter, bifrostBeamPrism);

    const beamStreaks: THREE.Mesh[] = [];
    const streakGeo = new THREE.CylinderGeometry(0.014, 0.022, 2.4, 6);
    for (let st = 0; st < 8; st++) {
      const sMesh = new THREE.Mesh(
        streakGeo,
        new THREE.MeshBasicMaterial({
          color: st % 3 === 0 ? 0xfffbeb : st % 3 === 1 ? 0xfacc15 : 0x38bdf8,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const ang = (st / 8) * Math.PI * 2;
      const rad = 0.35 + (st % 3) * 0.25;
      sMesh.position.set(Math.cos(ang) * rad, 1.5 + st * 1.1, Math.sin(ang) * rad);
      bifrostBeamGroup.add(sMesh);
      beamStreaks.push(sMesh);
    }

    // B. Engraved Bifrost Ground Impact Rune Seal & Shockwave
    const bifrostSealGroup = new THREE.Group();
    bifrostSealGroup.position.set(0, -1.15, 0);
    thorGroup.add(bifrostSealGroup);

    const sealMatPrimary = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sealMatSecondary = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sealRing1 = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.52, 48), sealMatPrimary);
    const sealRing2 = new THREE.Mesh(new THREE.RingGeometry(0.84, 0.9, 56), sealMatSecondary);
    const sealRing3 = new THREE.Mesh(new THREE.RingGeometry(1.24, 1.32, 64), sealMatPrimary);
    const sealRing4 = new THREE.Mesh(new THREE.RingGeometry(1.62, 1.67, 64), sealMatSecondary);
    const sealDiscGlow = new THREE.Mesh(
      new THREE.CircleGeometry(1.25, 48),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    bifrostSealGroup.add(sealRing1, sealRing2, sealRing3, sealRing4, sealDiscGlow);

    const runeSpokeGeo = new THREE.BoxGeometry(0.036, 0.34, 0.015);
    for (let rk = 0; rk < 12; rk++) {
      const spoke = new THREE.Mesh(runeSpokeGeo, rk % 2 === 0 ? sealMatPrimary : sealMatSecondary);
      const a = (rk / 12) * Math.PI * 2;
      spoke.position.set(Math.cos(a) * 1.07, Math.sin(a) * 1.07, 0);
      spoke.rotation.z = a + Math.PI * 0.5;
      bifrostSealGroup.add(spoke);
    }

    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xfffbeb,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const thorShockwave = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.0, 56), shockwaveMat);
    bifrostSealGroup.add(thorShockwave);

    // C. Ultra-Detailed Nidavellir Uru Stormbreaker & Power Source Aura Farming
    const stormbreakerGroup = new THREE.Group();
    thorGroup.add(stormbreakerGroup);

    const grootTex = createGrootBarkTexture(Math.min(deviceProfile.textureSize, 256));
    const woodMat = new THREE.MeshStandardMaterial({
      map: grootTex,
      color: 0x6b4423,
      roughness: 0.72,
      metalness: 0.14,
    });
    const uruTextures = createUruMetalTexture(deviceProfile.textureSize);
    const uruMetalMat = new THREE.MeshStandardMaterial({
      map: uruTextures.map,
      emissiveMap: uruTextures.emissiveMap,
      color: 0x94a3b8,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.94,
      roughness: 0.22,
    });
    const uruGoldGlowMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      metalness: 0.72,
      roughness: 0.24,
    });
    const odinBlueMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.85,
      metalness: 0.5,
      roughness: 0.2,
    });

    // Organic S-curved Groot living wood core shaft + dual intertwined helical vines
    const shaftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.07, -1.16, 0.02),
      new THREE.Vector3(0.05, -0.58, 0.03),
      new THREE.Vector3(-0.03, 0.08, -0.02),
      new THREE.Vector3(0.01, 0.68, 0),
    ]);
    const mainShaft = new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 28, 0.044, 10, false), woodMat);
    stormbreakerGroup.add(mainShaft);

    for (let v = 0; v < 2; v++) {
      const vinePts: THREE.Vector3[] = [];
      const phase = v * Math.PI;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const pt = shaftCurve.getPoint(t);
        const ang = t * Math.PI * 6 + phase;
        const rad = 0.052 + (t > 0.78 ? (t - 0.78) * 0.12 : 0);
        vinePts.push(new THREE.Vector3(pt.x + Math.cos(ang) * rad, pt.y, pt.z + Math.sin(ang) * rad));
      }
      const vineCurve = new THREE.CatmullRomCurve3(vinePts);
      const vineMesh = new THREE.Mesh(
        new THREE.TubeGeometry(vineCurve, 32, 0.019, 7, false),
        woodMat
      );
      stormbreakerGroup.add(vineMesh);
    }

    // Braided Groot collar tendrils clasping the Uru head neck + glowing pommel cap
    const collarWrap = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.025, 10, 24), woodMat);
    collarWrap.position.set(0, 0.48, 0);
    collarWrap.rotation.x = Math.PI * 0.46;
    const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 20), uruGoldGlowMat);
    pommelRing.position.set(-0.07, -1.16, 0.02);
    pommelRing.rotation.x = Math.PI * 0.5;
    stormbreakerGroup.add(collarWrap, pommelRing);

    // Sweeping MCU Bearded Dane-Axe Uru Blade (textured forged steel + rune channels)
    const axeShape = new THREE.Shape();
    axeShape.moveTo(0.04, 0.36);
    axeShape.quadraticCurveTo(0.32, 0.42, 0.52, 0.66);
    axeShape.quadraticCurveTo(0.68, 0.84, 0.74, 0.92);
    axeShape.quadraticCurveTo(0.84, 0.55, 0.72, 0.18);
    axeShape.quadraticCurveTo(0.46, 0.28, 0.04, 0.32);
    axeShape.closePath();
    const axeGeo = new THREE.ExtrudeGeometry(axeShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 3,
    });
    axeGeo.translate(0, 0, -0.055);
    const axeBlade = new THREE.Mesh(axeGeo, uruMetalMat);

    // Razor luminous plasma edge tracing the curved Dane-Axe cutting lip
    const edgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.74, 0.92, 0),
      new THREE.Vector3(0.79, 0.55, 0),
      new THREE.Vector3(0.72, 0.18, 0),
    ]);
    const axeRazorEdge = new THREE.Mesh(
      new THREE.TubeGeometry(edgeCurve, 20, 0.016, 8, false),
      uruGoldGlowMat
    );

    // Chamfered Octagonal Flat-Faced War Hammer Poll (opposite axe blade)
    const hammerPoll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.32, 8), uruMetalMat);
    hammerPoll.rotation.z = Math.PI * 0.5;
    hammerPoll.position.set(-0.19, 0.52, 0);

    // Odinforce & Nidavellir dual-glow power conduits locking Groot shaft into Uru head
    const neckSocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.2), uruMetalMat);
    neckSocket.position.set(0.0, 0.52, 0);
    const powerVeinGold = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 24), uruGoldGlowMat);
    powerVeinGold.position.set(-0.19, 0.52, 0);
    powerVeinGold.rotation.y = Math.PI * 0.5;
    const powerVeinBlue = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 24), odinBlueMat);
    powerVeinBlue.position.set(-0.34, 0.52, 0);
    powerVeinBlue.rotation.y = Math.PI * 0.5;

    stormbreakerGroup.add(
      axeBlade,
      axeRazorEdge,
      hammerPoll,
      neckSocket,
      powerVeinGold,
      powerVeinBlue
    );

    // Asgardian Power-Source Aura Farming (Norse Runic Projection Mandala + Nidavellir Star Halo)
    const runicMandalaTex = createNorseRunicMandalaTexture(deviceProfile.textureSize);
    const thorAuraMandala = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: runicMandalaTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    thorAuraMandala.position.set(0, 0.2, -0.45);
    thorGroup.add(thorAuraMandala);

    const nidavellirStarHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({
        map: createRadialGlowTexture(
          'rgba(255, 251, 235, 0.9)',
          'rgba(250, 204, 21, 0.42)',
          'rgba(56, 189, 248, 0.0)',
          Math.min(deviceProfile.textureSize, 256)
        ),
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    nidavellirStarHalo.position.set(0, 0.25, -0.55);
    thorGroup.add(nidavellirStarHalo);

    // D. Volumetric 3D Forked Lightning Pool (thick additive plasma core + gold outer aura)
    interface ThorBoltSegment {
      core: THREE.Mesh;
      glow: THREE.Mesh;
    }
    interface ThorVolumetricBolt {
      segments: ThorBoltSegment[];
      kind: 'sky' | 'radial' | 'fork';
      angle: number;
      phase: number;
    }
    const thorBolts: ThorVolumetricBolt[] = [];
    const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, false);
    const boltCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfffbeb,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const boltGlowGoldMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const boltGlowAmberMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const totalBolts = 16;
    const segsPerBolt = 6;
    for (let b = 0; b < totalBolts; b++) {
      const kind: 'sky' | 'radial' | 'fork' = b < 5 ? 'sky' : b < 11 ? 'radial' : 'fork';
      const segs: ThorBoltSegment[] = [];
      for (let s = 0; s < segsPerBolt; s++) {
        const core = new THREE.Mesh(unitCylGeo, boltCoreMat);
        const glow = new THREE.Mesh(unitCylGeo, b % 2 === 0 ? boltGlowGoldMat : boltGlowAmberMat);
        thorGroup.add(core, glow);
        segs.push({ core, glow });
      }
      thorBolts.push({
        segments: segs,
        kind,
        angle: (b / totalBolts) * Math.PI * 2,
        phase: b * 1.73,
      });
    }

    const _boltUp = new THREE.Vector3(0, 1, 0);
    const _boltDir = new THREE.Vector3();
    const _boltMid = new THREE.Vector3();
    const _boltA = new THREE.Vector3();
    const _boltB = new THREE.Vector3();

    // E. Contrasting Iron Man Mark-85 Crimson & Arc-Cyan Perimeter Rings
    const ironManContrastGroup = new THREE.Group();
    thorGroup.add(ironManContrastGroup);
    const ironCrimsonRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.032, 10, 64),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x991b1b,
        emissiveIntensity: 0.55,
        metalness: 0.85,
        roughness: 0.22,
      })
    );
    const ironCyanArcRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.54, 0.018, 8, 56),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      })
    );
    ironManContrastGroup.add(ironCrimsonRing, ironCyanArcRing);
    for (let ip = 0; ip < 4; ip++) {
      const repulsorNode = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
        })
      );
      const a = (ip / 4) * Math.PI * 2;
      repulsorNode.position.set(Math.cos(a) * 1.54, Math.sin(a) * 1.54, 0);
      ironCyanArcRing.add(repulsorNode);
    }

    // Entity Group M: Colossal Lord Vishnu Space Entity & Detailed Sudarshan Chakra (Ramayana Epic Aesthetic)
    const vishnuScene = createVishnuCosmicScene(scene, deviceProfile.textureSize);
    const vishnuGroup = vishnuScene.group;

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
    let isOffscreen = false;
    let reducedMotion = initialProfile.prefersReducedMotion;
    let renderedReducedFrame = false;
    let lastColorSignature = '';
    let lastQualityMode = configRef.current.qualityMode || 'auto';
    let activeProfile = deviceProfile;
    let effectiveParticles = configRef.current.particleCount;
    let prevProgress = 0;
    let scrollVelSmooth = 0;

    const motionMql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => {
      reducedMotion = motionMql?.matches === true;
      renderedReducedFrame = false;
    };
    motionMql?.addEventListener?.('change', handleMotionChange);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isOffscreen = entries[0] ? !entries[0].isIntersecting : false;
              if (!isOffscreen) clock.getDelta();
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(container);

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
      if (isPaused || isOffscreen) return;
      if (reducedMotion && renderedReducedFrame && Math.abs(scrollProgressRef.current - prevProgress) < 0.002) {
        return;
      }
      renderedReducedFrame = true;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const cfg = configRef.current;

      // Live device-adaptive quality scaling (Auto FPS controller or manual override)
      const requestedQuality = cfg.qualityMode || 'auto';
      if (requestedQuality !== lastQualityMode) {
        lastQualityMode = requestedQuality;
        activeProfile = detectDeviceProfile(requestedQuality, renderer.getContext());
        adaptiveFps.updateProfile(activeProfile);
        renderer.setPixelRatio(adaptiveFps.currentDpr);
        lastColorSignature = '';
      } else {
        const sample = adaptiveFps.sample(performance.now());
        if (sample.changed) {
          renderer.setPixelRatio(sample.dpr);
          lastColorSignature = '';
        }
      }

      // Sync theme colors, FOV, fog & adaptive particle budget dynamically
      const sig = `${cfg.keyLightColor}|${cfg.rimLightColor}|${cfg.particleColorA}|${cfg.particleColorB}|${cfg.particleCount}|${cfg.fogDensity}|${cfg.cameraFov}|${cfg.backgroundHex}|${adaptiveFps.detailScale.toFixed(1)}`;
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

        const deviceCap = Math.floor(cfg.particleCount * activeProfile.particleFactor * adaptiveFps.detailScale);
        effectiveParticles = Math.max(80, Math.min(maxParticles, deviceCap));
        pGeo.setDrawRange(0, effectiveParticles);

        const cA = new THREE.Color(cfg.particleColorA);
        const cB = new THREE.Color(cfg.particleColorB);
        const colAttr = pGeo.attributes.color as THREE.BufferAttribute;
        for (let i = 0; i < maxParticles; i++) {
          const c = pSeeds[i] > 0.35 ? cA : cB;
          colAttr.setXYZ(i, c.r, c.g, c.b);
        }
        colAttr.needsUpdate = true;
      }

      mouse.x = lerp(mouse.x, mouse.targetX, 0.085);
      mouse.y = lerp(mouse.y, mouse.targetY, 0.085);

      const p = override2DRef.current ? 0.0 : clamp01(scrollProgressRef.current);
      const rawScrollVel = Math.abs(p - prevProgress) / Math.max(dt, 0.008);
      prevProgress = p;
      scrollVelSmooth = lerp(scrollVelSmooth, Math.min(rawScrollVel, 1.5), 0.16);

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

      // Ambient stars / space dust field
      particles.rotation.y = elapsed * 0.018 * cfg.flightSpeed + mouse.x * 0.08;
      particles.rotation.x = mouse.y * 0.04;
      pMat.size = isMobileViewport ? 0.09 : 0.1;

      // Additive Seasonal Weather Overlay (Winter Snow / Monsoon Rain / Embers / Stardust / Aurora Veil)
      const resolvedOverlay =
        cfg.seasonalOverlay && cfg.seasonalOverlay !== 'none'
          ? cfg.seasonalOverlay
          : cfg.preset === 'winter-arc' || cfg.entityMode === 'winter-squadron'
            ? 'winter-snow'
            : cfg.preset === 'monsoon-storm'
              ? 'monsoon-rain'
              : 'none';
      seasonalOverlaySystem.update({
        overlay: resolvedOverlay,
        elapsed,
        dt,
        speed: cfg.flightSpeed,
        cameraZ: camera.position.z,
        detailScale: activeProfile.particleFactor * adaptiveFps.detailScale,
        isMobile: isMobileViewport,
      });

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
      const showOrrery = cfg.entityMode === 'solar-orrery';
      const showWave = cfg.entityMode === 'cyber-grid-wave';
      const showHelix = cfg.entityMode === 'dna-helix';
      const showAurora = cfg.entityMode === 'aurora-ribbons';
      const showPortal = cfg.entityMode === 'doctor-strange-portal';
      const showQuantum = cfg.entityMode === 'quantum-realm-tunnel';
      const showStark = cfg.entityMode === 'stark-arc-hud';
      const showVibranium = cfg.entityMode === 'vibranium-sand';
      const showSpider = cfg.entityMode === 'spider-web-matrix';
      const showThor = cfg.entityMode === 'thor-golden-lightning';
      const showVishnu = cfg.entityMode === 'vishnu-cosmic-chakra';

      squadronGroup.visible = showPlanes;
      orbitalGroup.visible = showOrbital;
      orreryGroup.visible = showOrrery;
      waveGroup.visible = showWave;
      helixGroup.visible = showHelix;
      auroraGroup.visible = showAurora;
      portalGroup.visible = showPortal;
      quantumGroup.visible = showQuantum;
      starkGroup.visible = showStark;
      vibraniumGroup.visible = showVibranium;
      spiderGroup.visible = showSpider;
      thorGroup.visible = showThor;
      vishnuGroup.visible = showVishnu;

      if (showPortal) {
        portalGroup.scale.setScalar(lerp(0.55, 1.25, morph3D));
        portalGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(mouse.x * 0.9, -mouse.y * 0.45, camera.position.z - 8.2),
          morph3D
        );
        portalGroup.rotation.y = lerp(0, mouse.x * 0.28, morph3D);
        portalGroup.rotation.x = lerp(0, -mouse.y * 0.22, morph3D);
        portalMandala.rotation.z = elapsed * 0.9 * cfg.flightSpeed;
        portalRings.forEach((rMesh, idx) => {
          rMesh.rotation.z = elapsed * (idx % 2 === 0 ? 1.4 : -1.1) * cfg.flightSpeed;
          rMesh.rotation.x = lerp(0, Math.sin(elapsed * 0.7 + idx) * 0.28, morph3D);
          rMesh.position.z = lerp(0, (idx - 1.5) * 0.35, morph3D);
        });
        mirrorShards.forEach((shard, idx) => {
          shard.rotation.x = elapsed * (0.6 + idx * 0.08);
          shard.rotation.y = elapsed * (0.8 - idx * 0.05);
          shard.scale.setScalar(lerp(0.15, 1.0, morph3D));
        });
      }

      if (showQuantum) {
        quantumGroup.scale.setScalar(lerp(0.42, 1.2, morph3D));
        quantumGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(mouse.x * 0.5, -mouse.y * 0.3, camera.position.z - 4.0),
          morph3D
        );
        quantumRings.forEach((qMesh, q) => {
          const zTravel = ((q * 1.4 - elapsed * 4.5 * cfg.flightSpeed) % 22.4 + 22.4) % 22.4;
          qMesh.position.z = lerp(0, -zTravel, morph3D);
          qMesh.rotation.z = elapsed * (q % 2 === 0 ? 0.8 : -0.6) * cfg.flightSpeed;
          qMesh.rotation.x = lerp(0, Math.sin(elapsed + q * 0.4) * 0.14, morph3D);
        });
      }

      if (showStark) {
        starkScene.update({
          elapsed,
          dt,
          morph3D,
          speed: cfg.flightSpeed,
          mouse,
          scrollVel: scrollVelSmooth,
          figWorldCenter,
          cameraZ: camera.position.z,
          detailScale: adaptiveFps.detailScale,
          isMobile: isMobileViewport,
        });
      }

      if (showVibranium) {
        wakandaScene.update({
          elapsed,
          dt,
          morph3D,
          speed: cfg.flightSpeed,
          mouse,
          scrollVel: scrollVelSmooth,
          figWorldCenter,
          cameraZ: camera.position.z,
          detailScale: adaptiveFps.detailScale,
          isMobile: isMobileViewport,
        });
      }

      if (showSpider) {
        spiderScene.update({
          elapsed,
          dt,
          morph3D,
          speed: cfg.flightSpeed,
          mouse,
          scrollVel: scrollVelSmooth,
          figWorldCenter,
          cameraZ: camera.position.z,
          detailScale: adaptiveFps.detailScale,
          isMobile: isMobileViewport,
        });
      }

      if (showThor) {
        const speed = cfg.flightSpeed;
        thorGroup.scale.setScalar(lerp(0.42, 1.08, morph3D));
        thorGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(mouse.x * 0.85, -mouse.y * 0.35 + 0.12, camera.position.z - 8.2),
          morph3D
        );

        // Thunder surge & Wakanda Bifrost landing impact curve
        const scrollImpact = Math.sin(clamp01((morph3D - 0.06) / 0.8) * Math.PI);
        const surgeCycle = (elapsed * 0.72 * speed) % 1;
        const thunderSurge = Math.pow(Math.max(0, Math.sin(surgeCycle * Math.PI)), 6);
        const intensityBoost = clamp01(scrollImpact * 0.85 + thunderSurge * 0.9);

        // Subtle realistic lightning illumination on dark steel Uru & armor
        const flashFlicker = Math.sin(elapsed * 32 * speed) * 0.5 + 0.5;
        thorFlashLight.intensity = lerp(0.5, 2.8, intensityBoost * (0.5 + 0.5 * flashFlicker));

        // Subtle translucent Bifrost beam — atmospheric mist shaft instead of neon wash
        const skyRise = smoothstep(0.02, 0.3, morph3D);
        const beamVis = lerp(0.04, 0.42, morph3D) + scrollImpact * 0.24;
        bifrostBeamInnerMat.opacity = clamp01(0.16 * beamVis + intensityBoost * 0.1);
        bifrostBeamMidMat.opacity = clamp01(0.12 * beamVis + intensityBoost * 0.08);
        bifrostBeamOuterMat.opacity = clamp01(0.07 * beamVis + intensityBoost * 0.06);
        bifrostBeamPrismMat.opacity = clamp01(0.05 * beamVis + scrollImpact * 0.07);
        const beamScaleXZ = lerp(0.38, 1.0, morph3D) + intensityBoost * 0.16;
        bifrostBeamGroup.scale.set(beamScaleXZ, lerp(0.12, 1.0, skyRise), beamScaleXZ);
        bifrostBeamGroup.rotation.y = elapsed * 1.1 * speed;

        beamStreaks.forEach((streak, sIdx) => {
          const drop = ((elapsed * 4.4 * speed + sIdx * 1.37) % 10.5);
          streak.position.y = 8.5 - drop;
          streak.visible = morph3D > 0.14;
        });

        // Bifrost Ground Rune Seal & Subtle Expanding Shockwave
        bifrostSealGroup.position.y = lerp(-0.35, -1.25, morph3D);
        bifrostSealGroup.rotation.x = lerp(0, -Math.PI * 0.44, morph3D);
        bifrostSealGroup.scale.setScalar(lerp(0.85, 1.65, morph3D));
        sealRing1.rotation.z = elapsed * 0.9 * speed;
        sealRing2.rotation.z = -elapsed * 0.7 * speed;
        sealRing3.rotation.z = elapsed * 0.45 * speed;
        sealRing4.rotation.z = -elapsed * 0.35 * speed;
        sealMatPrimary.opacity = lerp(0.32, 0.56, morph3D) * (0.75 + 0.25 * intensityBoost);

        const shockScale = 0.4 + surgeCycle * 4.2;
        thorShockwave.scale.setScalar(shockScale);
        shockwaveMat.opacity = morph3D * (1 - surgeCycle) * (0.36 * thunderSurge + 0.1);

        // Stormbreaker drops cleanly and reveals realistic cold Uru metal + warm amber runes
        const diveArc = Math.sin(clamp01(morph3D * 1.15) * Math.PI);
        stormbreakerGroup.scale.setScalar(lerp(1.12, 1.45, morph3D));
        stormbreakerGroup.position.set(
          0,
          lerp(0.08, -0.05, morph3D) + diveArc * 1.45 + Math.sin(elapsed * 2.0 * speed) * 0.05 * morph3D,
          lerp(0, 0.42, morph3D)
        );
        stormbreakerGroup.rotation.x = lerp(0.0, 0.22, morph3D) + diveArc * 0.5;
        stormbreakerGroup.rotation.y = lerp(0.15, Math.PI * 2 + mouse.x * 0.45, morph3D) + elapsed * 0.3 * morph3D;
        stormbreakerGroup.rotation.z = lerp(-0.32, -0.18 + Math.sin(elapsed * 1.5) * 0.06, morph3D);
        uruGoldGlowMat.emissiveIntensity = 0.52 + intensityBoost * 0.85;
        uruMetalMat.emissiveIntensity = 0.2 + intensityBoost * 0.5;
        odinBlueMat.emissiveIntensity = 0.65 + intensityBoost * 0.9;

        // Subtle Asgardian Aura Mandala
        thorAuraMandala.rotation.z = -elapsed * 0.32 * speed;
        thorAuraMandala.scale.setScalar(lerp(0.65, 1.35 + intensityBoost * 0.18, morph3D));
        (thorAuraMandala.material as THREE.MeshBasicMaterial).opacity = lerp(0.22, 0.44, morph3D);
        nidavellirStarHalo.scale.setScalar(lerp(0.55, 1.25 + intensityBoost * 0.2, morph3D));
        (nidavellirStarHalo.material as THREE.MeshBasicMaterial).opacity = lerp(0.15, 0.34, morph3D);

        // Crisp Forked Lightning arcing wide across the entire 3D space canvas
        const flickerTick = Math.floor(elapsed * 20 * speed);
        const visibleBoltCap = isMobileViewport ? 10 : totalBolts;

        thorBolts.forEach((bolt, bIdx) => {
          const active = bIdx < visibleBoltCap && (morph3D > 0.06 || bIdx % 2 === 0);
          if (!active) {
            bolt.segments.forEach((seg) => {
              seg.core.visible = false;
              seg.glow.visible = false;
            });
            return;
          }

          const rotAng = bolt.angle + elapsed * (bolt.kind === 'sky' ? 0.55 : 0.85) * speed;
          const jitterAmp = lerp(0.1, 0.42, morph3D) * (1 + intensityBoost * 0.45);

          let startX = 0;
          let startY = 0.45;
          let startZ = 0;
          let endX = 0;
          let endY = -1.1;
          let endZ = 0;

          if (bolt.kind === 'sky') {
            startX = Math.cos(rotAng) * 1.45 * morph3D;
            startY = lerp(1.6, 6.4, morph3D);
            startZ = Math.sin(rotAng) * 1.15 * morph3D;
            endX = Math.cos(rotAng + 0.3) * 0.25;
            endY = stormbreakerGroup.position.y + 0.42;
            endZ = 0.1 * morph3D;
          } else if (bolt.kind === 'radial') {
            const rad = lerp(1.15, 5.4, morph3D) + intensityBoost * 0.65;
            startX = 0.08;
            startY = stormbreakerGroup.position.y + 0.45;
            startZ = 0.1 * morph3D;
            endX = Math.cos(rotAng) * rad;
            endY = lerp(Math.sin(rotAng) * 0.95, -1.2 + Math.sin(bolt.phase + elapsed * 2.5) * 1.4, morph3D);
            endZ = Math.sin(rotAng) * rad * 0.65 * morph3D;
          } else {
            const radStart = lerp(0.55, 1.5, morph3D);
            const radEnd = lerp(1.25, 6.2, morph3D);
            startX = Math.cos(rotAng) * radStart;
            startY = lerp(0.3, 1.6, morph3D);
            startZ = Math.sin(rotAng) * radStart * morph3D;
            endX = Math.cos(rotAng + 0.45) * radEnd;
            endY = lerp(Math.sin(rotAng + 0.4) * 1.1, -0.45 + Math.cos(bolt.phase) * 2.2, morph3D);
            endZ = Math.sin(rotAng + 0.45) * radEnd * 0.6 * morph3D;
          }

          const thicknessScale = (bolt.kind === 'fork' ? 0.58 : 0.85) * lerp(0.55, 0.95 + intensityBoost * 0.25, morph3D);

          for (let s = 0; s < segsPerBolt; s++) {
            const seg = bolt.segments[s];
            const t0 = s / segsPerBolt;
            const t1 = (s + 1) / segsPerBolt;

            const j0 = s === 0 ? 0 : Math.sin(flickerTick * 9.7 + bIdx * 17 + s * 6.3) * jitterAmp;
            const k0 = s === 0 ? 0 : Math.cos(flickerTick * 6.1 + bIdx * 11 + s * 4.9) * jitterAmp * 0.7;
            const j1 = s === segsPerBolt - 1 ? 0 : Math.sin(flickerTick * 9.7 + bIdx * 17 + (s + 1) * 6.3) * jitterAmp;
            const k1 = s === segsPerBolt - 1 ? 0 : Math.cos(flickerTick * 6.1 + bIdx * 11 + (s + 1) * 4.9) * jitterAmp * 0.7;

            _boltA.set(
              lerp(startX, endX, t0) + j0,
              lerp(startY, endY, t0) + k0 * 0.45,
              (lerp(startZ, endZ, t0) + k0) * morph3D
            );
            _boltB.set(
              lerp(startX, endX, t1) + j1,
              lerp(startY, endY, t1) + k1 * 0.45,
              (lerp(startZ, endZ, t1) + k1) * morph3D
            );

            _boltDir.subVectors(_boltB, _boltA);
            const segLen = _boltDir.length();
            if (segLen < 0.005) {
              seg.core.visible = false;
              seg.glow.visible = false;
              continue;
            }
            seg.core.visible = true;
            seg.glow.visible = true;

            _boltMid.addVectors(_boltA, _boltB).multiplyScalar(0.5);
            _boltDir.normalize();

            seg.core.position.copy(_boltMid);
            seg.core.quaternion.setFromUnitVectors(_boltUp, _boltDir);
            seg.core.scale.set(0.011 * thicknessScale, segLen, 0.011 * thicknessScale);

            seg.glow.position.copy(_boltMid);
            seg.glow.quaternion.copy(seg.core.quaternion);
            seg.glow.scale.set(0.028 * thicknessScale, segLen, 0.028 * thicknessScale);
          }
        });

        // Wide Iron Man Mark-85 Perimeter Contrast Rings framing the full viewport
        ironManContrastGroup.scale.setScalar(lerp(0.85, 1.85, morph3D));
        ironManContrastGroup.rotation.x = lerp(0, 0.45 + Math.sin(elapsed * 0.8) * 0.25, morph3D);
        ironManContrastGroup.rotation.y = lerp(0, elapsed * 0.65 * speed, morph3D);
        ironCrimsonRing.rotation.z = elapsed * 0.55 * speed;
        ironCyanArcRing.rotation.z = -elapsed * 1.15 * speed;
        ironCyanArcRing.rotation.x = lerp(0, Math.cos(elapsed * 1.1) * 0.35, morph3D);
      }

      if (showVishnu) {
        vishnuScene.update({
          elapsed,
          dt,
          morph3D,
          speed: cfg.flightSpeed,
          mouse,
          scrollVel: scrollVelSmooth,
          figWorldCenter,
          cameraZ: camera.position.z,
          detailScale: adaptiveFps.detailScale,
          isMobile: isMobileViewport,
        });
      }

      if (showOrrery) {
        orreryScene.update({
          elapsed,
          dt,
          morph3D,
          speed: cfg.flightSpeed,
          mouse,
          scrollVel: scrollVelSmooth,
          figWorldCenter,
          cameraZ: camera.position.z,
          detailScale: adaptiveFps.detailScale,
          isMobile: isMobileViewport,
        });
      }

      if (showWave) {
        waveGroup.scale.setScalar(lerp(0.22, 1.0, morph3D));
        waveGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(0, -1.8, camera.position.z - 10.5),
          morph3D
        );
        waveGroup.rotation.x = lerp(0, -Math.PI / 2.5, morph3D);
        const wAttr = waveGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < wAttr.count; i++) {
          const x = wAttr.getX(i);
          const y = wAttr.getY(i);
          const zAmp = lerp(0.02, 0.88 + Math.min(0.45, scrollVelSmooth * 0.9), morph3D);
          const distCursor = Math.hypot(x - mouse.x * 5, y + mouse.y * 4);
          const ripple = Math.sin(distCursor * 0.85 - elapsed * 2.6 * cfg.flightSpeed) * 0.35;
          const z =
            (Math.sin(x * 0.65 + elapsed * 1.6 * cfg.flightSpeed) +
              Math.cos(y * 0.75 + elapsed * 1.2 * cfg.flightSpeed) +
              ripple) *
            0.42 *
            zAmp;
          wAttr.setZ(i, z);
        }
        wAttr.needsUpdate = true;
        waveMat.color.set(cfg.keyLightColor);
      }

      if (showHelix) {
        helixGroup.scale.setScalar(lerp(0.38, 1.08, morph3D));
        helixGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(mouse.x * 0.9, -mouse.y * 0.4, camera.position.z - 8.4),
          morph3D
        );
        helixGroup.rotation.z = lerp(0.18, -0.35 + mouse.x * 0.22, morph3D);
        helixGroup.rotation.x = lerp(0, -mouse.y * 0.16, morph3D);

        const twist = elapsed * 1.15 * cfg.flightSpeed + scrollVelSmooth * 2.5;
        const radius = 0.88;
        helixNodes.forEach((n, idx) => {
          // Flat sine/cosine phase smoothly unfolds into helical depth without discontinuous flips
          const angle = n.phase + twist;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius * morph3D;

          n.a.position.set(x, n.y, z);
          n.b.position.set(-x, n.y, -z);

          strandAPos[idx * 3] = x;
          strandAPos[idx * 3 + 1] = n.y;
          strandAPos[idx * 3 + 2] = z;
          strandBPos[idx * 3] = -x;
          strandBPos[idx * 3 + 1] = n.y;
          strandBPos[idx * 3 + 2] = -z;

          _hxA.set(x, n.y, z);
          _hxB.set(-x, n.y, -z);
          _hxDir.subVectors(_hxB, _hxA);
          const span = _hxDir.length();
          if (span > 0.02) {
            n.bar.visible = true;
            n.bar.position.set(0, n.y, 0);
            _hxDir.divideScalar(span);
            n.bar.quaternion.setFromUnitVectors(_hxX, _hxDir);
            n.bar.scale.set(span, 1, 1);
          } else {
            n.bar.visible = false;
          }
        });
        strandAGeo.attributes.position.needsUpdate = true;
        strandBGeo.attributes.position.needsUpdate = true;
      }

      if (showAurora) {
        auroraGroup.position.z = camera.position.z - 1.5;
        auroraRibbons.forEach((rib) => {
          rib.mat.uniforms.uTime.value = elapsed * cfg.flightSpeed;
          const posAttr = rib.geo.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < posAttr.count; i++) {
            const x = posAttr.getX(i);
            const yBase = posAttr.getY(i);
            const zWave =
              Math.sin(x * 0.35 + elapsed * 0.85 * cfg.flightSpeed + rib.offset + mouse.x * 0.6) * 1.45 +
              Math.cos(yBase * 0.8 + elapsed * 0.5) * 0.35;
            posAttr.setZ(i, zWave);
          }
          posAttr.needsUpdate = true;
        });
      }

      if (showOrbital) {
        const orbScale = lerp(0.32, 1.08, morph3D);
        orbitalGroup.scale.setScalar(orbScale);
        orbitalGroup.position.lerpVectors(
          figWorldCenter,
          new THREE.Vector3(mouse.x * 0.95, -mouse.y * 0.45, camera.position.z - 8.8),
          morph3D
        );
        orbitalGroup.rotation.y = lerp(0, mouse.x * 0.22, morph3D);
        orbitalGroup.rotation.x = lerp(0, -mouse.y * 0.16, morph3D);

        coreEarth.rotation.y = elapsed * 0.22 * cfg.flightSpeed;
        coreWire.rotation.y = -elapsed * 0.18 * cfg.flightSpeed;
        coreWire.rotation.x = elapsed * 0.12 * cfg.flightSpeed;
        orbitRingA.rotation.z = elapsed * 0.25 * cfg.flightSpeed;
        orbitRingB.rotation.z = -elapsed * 0.2 * cfg.flightSpeed;

        satNodes.forEach((sat, idx) => {
          const a = elapsed * sat.speed * cfg.flightSpeed + sat.phase;
          const sx = Math.cos(a) * sat.radius;
          const sy = Math.sin(a) * sat.radius * Math.sin(sat.tilt) * morph3D;
          const sz = Math.sin(a) * sat.radius * Math.cos(sat.tilt) * morph3D;
          sat.root.position.set(sx, sy, sz);
          sat.root.lookAt(0, 0, 0);

          // Link satellite -> Earth core
          synapticPos[idx * 6] = sx;
          synapticPos[idx * 6 + 1] = sy;
          synapticPos[idx * 6 + 2] = sz;
          synapticPos[idx * 6 + 3] = 0;
          synapticPos[idx * 6 + 4] = 0;
          synapticPos[idx * 6 + 5] = 0;
        });

        // Link adjacent satellites in mesh network
        for (let idx = 0; idx < satNodes.length; idx++) {
          const next = satNodes[(idx + 1) % satNodes.length];
          const cur = satNodes[idx];
          const base = (satNodes.length + idx) * 6;
          synapticPos[base] = cur.root.position.x;
          synapticPos[base + 1] = cur.root.position.y;
          synapticPos[base + 2] = cur.root.position.z;
          synapticPos[base + 3] = next.root.position.x;
          synapticPos[base + 4] = next.root.position.y;
          synapticPos[base + 5] = next.root.position.z;
        }
        synapticGeo.attributes.position.needsUpdate = true;
      }

      if (showPlanes) {
        const t = elapsed * cfg.flightSpeed;
        squadron.forEach((plane, i) => {
          const localMorph = smoothstep(0.02 + i * 0.025, 0.18 + i * 0.03, p);

        const baseScale2D = isMobileViewport ? 0.38 : 0.45;
        const thickness = lerp(0.12, 1.0, localMorph);
        plane.bodyGroup.scale.set(
          lerp(baseScale2D, 1.0, localMorph),
          thickness,
          lerp(baseScale2D, 1.0, localMorph)
        );

        (plane.wireframeOverlay.material as THREE.LineBasicMaterial).opacity = lerp(
          isMobileViewport ? 1.0 : 0.92,
          0.05,
          localMorph
        );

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
            plane.baseOffset.x * (isMobileViewport ? 0.85 : 1.28) - diveArc * (isMobileViewport ? 1.2 : 2.1) + swayX + mouse.x * 0.85,
            lerp(0.25, isMobileViewport ? 1.25 : -1.5, runwayCruise) + diveArc * 1.1 + victoryClimb * 7.6 + swayY - mouse.y * 0.55,
            camera.position.z - (isMobileViewport ? 10.8 : 8.6) + plane.baseOffset.z * 1.15 - victoryClimb * 7.5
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

          const trailColor =
            cfg.preset === 'winter-arc' ||
            cfg.entityMode === 'winter-squadron' ||
            resolvedOverlay === 'winter-snow'
              ? 0xbae6fd
              : 0xdbe7f5;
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
      observer?.disconnect();
      motionMql?.removeEventListener?.('change', handleMotionChange);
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
