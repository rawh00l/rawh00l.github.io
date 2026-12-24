import * as THREE from 'three';
import type { SeasonalOverlay } from '../data/sceneConfig';
import {
  createPlanetTexture,
  createRadialGlowTexture,
  createSaturnRingTexture,
  createSoftParticleTexture,
} from './proceduralTextures';
import type { HeroSceneHandle } from './heroScenes';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * High-detail Procedural Solar System:
 * Glowing turbulent Sun with Fresnel Corona Shader + PointLight,
 * cratered Mars, living Earth + orbiting Moon + atmosphere halo, banded Jupiter,
 * Saturn with Cassini-division textured rings, and asteroid belt.
 */
export function createDetailedSolarSystem(scene: THREE.Scene, textureSize: number): HeroSceneHandle {
  const group = new THREE.Group();
  scene.add(group);

  const sunTex = createPlanetTexture('sun', textureSize);
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 36, 36),
    new THREE.MeshBasicMaterial({ map: sunTex })
  );
  group.add(sunMesh);

  // Fresnel Solar Corona Shader
  const coronaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float fres = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPos)), 0.0), 2.2);
        float pulse = 0.85 + 0.15 * sin(uTime * 3.0);
        vec3 col = mix(vec3(1.0, 0.55, 0.05), vec3(1.0, 0.94, 0.72), fres);
        gl_FragColor = vec4(col, fres * 0.78 * pulse);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const coronaSphere = new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 32), coronaMat);
  group.add(coronaSphere);

  const sunHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture(
        'rgba(254, 243, 199, 0.95)',
        'rgba(245, 158, 11, 0.42)',
        'rgba(234, 88, 12, 0.0)',
        textureSize
      ),
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  group.add(sunHalo);

  const sunLight = new THREE.PointLight(0xffedd5, 4.5, 22, 1.2);
  group.add(sunLight);

  interface PlanetRig {
    pivot: THREE.Group;
    mesh: THREE.Mesh;
    speed: number;
    spin: number;
    moonPivot?: THREE.Group;
  }
  const planets: PlanetRig[] = [];

  const addPlanet = (opts: {
    orbitR: number;
    size: number;
    kind: 'mars' | 'earth' | 'jupiter' | 'saturn';
    orbitSpeed: number;
    spinSpeed: number;
    tilt: number;
    ring?: boolean;
    hasMoon?: boolean;
    hasAtmosphere?: boolean;
  }) => {
    const track = new THREE.Mesh(
      new THREE.TorusGeometry(opts.orbitR, 0.007, 6, 80),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.34 })
    );
    track.rotation.x = Math.PI / 2;
    group.add(track);

    const pivot = new THREE.Group();
    pivot.rotation.y = opts.orbitR * 1.9;

    const tex = createPlanetTexture(opts.kind, Math.min(textureSize, 512));
    const mat =
      opts.kind === 'earth'
        ? new THREE.MeshPhysicalMaterial({
            map: tex,
            roughness: 0.42,
            metalness: 0.08,
            clearcoat: 0.35,
            clearcoatRoughness: 0.25,
          })
        : new THREE.MeshStandardMaterial({
            map: tex,
            roughness: opts.kind === 'mars' ? 0.85 : 0.55,
            metalness: 0.05,
          });

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(opts.size, 28, 28), mat);
    mesh.position.x = opts.orbitR;
    mesh.rotation.z = opts.tilt;

    if (opts.hasAtmosphere) {
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(opts.size * 1.12, 24, 24),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
          depthWrite: false,
        })
      );
      mesh.add(atmo);
    }

    if (opts.ring) {
      const rGeo = new THREE.RingGeometry(opts.size * 1.38, opts.size * 2.45, 64);
      // Map UVs radially (u = inner..outer radius) so Cassini division renders concentrically
      const pos = rGeo.attributes.position;
      const uv = rGeo.attributes.uv;
      const innerR = opts.size * 1.38;
      const outerR = opts.size * 2.45;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const r = Math.hypot(vx, vy);
        uv.setXY(i, (r - innerR) / (outerR - innerR), 0.5);
      }
      const saturnRing = new THREE.Mesh(
        rGeo,
        new THREE.MeshBasicMaterial({
          map: createSaturnRingTexture(Math.min(textureSize, 256)),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        })
      );
      saturnRing.rotation.x = Math.PI * 0.45;
      mesh.add(saturnRing);
    }

    let moonPivot: THREE.Group | undefined;
    if (opts.hasMoon) {
      moonPivot = new THREE.Group();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(opts.size * 0.28, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 })
      );
      moon.position.x = opts.size * 1.95;
      moonPivot.add(moon);
      mesh.add(moonPivot);
    }

    pivot.add(mesh);
    group.add(pivot);
    planets.push({ pivot, mesh, speed: opts.orbitSpeed, spin: opts.spinSpeed, moonPivot });
  };

  addPlanet({ orbitR: 0.95, size: 0.11, kind: 'mars', orbitSpeed: 1.45, spinSpeed: 0.9, tilt: 0.42 });
  addPlanet({
    orbitR: 1.48,
    size: 0.16,
    kind: 'earth',
    orbitSpeed: 1.0,
    spinSpeed: 1.25,
    tilt: 0.41,
    hasMoon: true,
    hasAtmosphere: true,
  });
  addPlanet({ orbitR: 2.15, size: 0.24, kind: 'jupiter', orbitSpeed: 0.62, spinSpeed: 1.65, tilt: 0.05 });
  addPlanet({
    orbitR: 2.95,
    size: 0.2,
    kind: 'saturn',
    orbitSpeed: 0.42,
    spinSpeed: 1.4,
    tilt: 0.46,
    ring: true,
  });
  addPlanet({
    orbitR: 4.15,
    size: 0.15,
    kind: 'earth',
    orbitSpeed: 0.28,
    spinSpeed: 1.1,
    tilt: 0.52,
    hasAtmosphere: true,
  });

  // Asteroid belt + wide outer Kuiper Stardust Field spanning full screen space
  const beltCount = 620;
  const beltPos = new Float32Array(beltCount * 3);
  for (let a = 0; a < beltCount; a++) {
    const ang = (a / beltCount) * Math.PI * 2 + Math.sin(a * 3.1) * 0.25;
    const isKuiper = a > 300;
    const rad = isKuiper ? 4.8 + ((a % 47) / 47) * 4.2 : 1.76 + Math.sin(a * 7.7) * 0.14;
    beltPos[a * 3] = Math.cos(ang) * rad;
    beltPos[a * 3 + 1] = Math.cos(a * 5.3) * (isKuiper ? 0.22 : 0.06);
    beltPos[a * 3 + 2] = Math.sin(ang) * rad;
  }
  const beltGeo = new THREE.BufferGeometry();
  beltGeo.setAttribute('position', new THREE.BufferAttribute(beltPos, 3));
  const asteroidBelt = new THREE.Points(
    beltGeo,
    new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.04,
      transparent: true,
      opacity: 0.72,
    })
  );
  group.add(asteroidBelt);

  return {
    group,
    update: ({ elapsed, morph3D, speed, mouse, figWorldCenter, cameraZ, detailScale }) => {
      coronaMat.uniforms.uTime.value = elapsed;
      group.scale.setScalar(lerp(0.38, 1.05, morph3D));
      group.position.lerpVectors(
        figWorldCenter,
        new THREE.Vector3(mouse.x * 0.9, -mouse.y * 0.42, cameraZ - 8.6),
        morph3D
      );
      group.rotation.x = lerp(Math.PI / 2, 0.36 + mouse.y * 0.16, morph3D);
      group.rotation.z = lerp(0, 0.14 + mouse.x * 0.14, morph3D);

      sunMesh.rotation.y = elapsed * 0.22 * speed;
      sunHalo.lookAt(mouse.x * 0.9, -mouse.y * 0.42, cameraZ);
      beltGeo.setDrawRange(0, Math.floor(beltCount * detailScale));
      asteroidBelt.rotation.y = elapsed * 0.18 * speed;

      planets.forEach((pl) => {
        pl.pivot.rotation.y = elapsed * pl.speed * speed;
        pl.mesh.rotation.y = elapsed * pl.spin * speed;
        if (pl.moonPivot) {
          pl.moonPivot.rotation.y = elapsed * 2.8 * speed;
        }
      });
    },
  };
}

export interface SeasonalOverlayHandle {
  update: (params: {
    overlay: SeasonalOverlay;
    elapsed: number;
    dt: number;
    speed: number;
    cameraZ: number;
    detailScale: number;
    isMobile: boolean;
  }) => void;
}

/**
 * Independent Additive Seasonal Overlay Engine:
 * Layers Winter Snowfall, Monsoon Rain, Golden Embers, Cosmic Stardust, or an Aurora Veil
 * ON TOP OF ANY primary 3D scene without replacing the active hero/cosmic entity!
 */
export function createSeasonalOverlaySystem(scene: THREE.Scene): SeasonalOverlayHandle {
  const maxSeasonal = 650;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(maxSeasonal * 3);
  const seeds = new Float32Array(maxSeasonal);
  for (let i = 0; i < maxSeasonal; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 32;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    seeds[i] = Math.random();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const particleTex = createSoftParticleTexture(64);
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    map: particleTex,
    size: 0.12,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  points.visible = false;
  scene.add(points);

  // Additive Aurora Veil Ribbon for 'aurora-veil' seasonal overlay
  const veilGeo = new THREE.PlaneGeometry(28, 4.4, 48, 4);
  const veilMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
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
      varying vec2 vUv;
      void main() {
        float wave = 0.5 + 0.5 * sin(vUv.x * 8.0 + uTime * 0.9);
        vec3 c1 = vec3(0.18, 0.92, 0.68);
        vec3 c2 = vec3(0.22, 0.68, 0.98);
        vec3 col = mix(c1, c2, wave);
        float edgeFade = sin(vUv.x * 3.14159) * sin(vUv.y * 3.14159);
        float shimmer = 0.65 + 0.35 * sin(vUv.x * 22.0 - uTime * 1.4);
        gl_FragColor = vec4(col, edgeFade * shimmer * 0.26);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const veilMesh = new THREE.Mesh(veilGeo, veilMat);
  veilMesh.position.set(0, 2.8, -10);
  veilMesh.visible = false;
  scene.add(veilMesh);

  let lastMode: SeasonalOverlay = 'none';

  return {
    update: ({ overlay, elapsed, dt, speed, cameraZ, detailScale, isMobile }) => {
      if (overlay === 'none') {
        points.visible = false;
        veilMesh.visible = false;
        lastMode = 'none';
        return;
      }

      if (overlay === 'aurora-veil') {
        points.visible = true;
        veilMesh.visible = true;
        veilMat.uniforms.uTime.value = elapsed * speed;
        veilMesh.position.z = cameraZ - 14;
        const vAttr = veilGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < vAttr.count; i++) {
          const vx = vAttr.getX(i);
          const vy = vAttr.getY(i);
          vAttr.setZ(
            i,
            Math.sin(vx * 0.35 + elapsed * 0.85 * speed) * 1.4 + Math.cos(vy * 0.7 + elapsed * 0.5) * 0.3
          );
        }
        vAttr.needsUpdate = true;
      } else {
        veilMesh.visible = false;
        points.visible = true;
      }

      if (overlay !== lastMode) {
        lastMode = overlay;
        if (overlay === 'winter-snow') {
          mat.color.setHex(0xe0f2fe);
          mat.size = 0.14;
          mat.opacity = 0.82;
        } else if (overlay === 'monsoon-rain') {
          mat.color.setHex(0x7dd3fc);
          mat.size = 0.085;
          mat.opacity = 0.65;
        } else if (overlay === 'autumn-embers') {
          mat.color.setHex(0xfbbf24);
          mat.size = 0.13;
          mat.opacity = 0.86;
        } else {
          mat.color.setHex(0xc4b5fd);
          mat.size = 0.11;
          mat.opacity = 0.78;
        }
      }

      const activeCount = Math.floor((isMobile ? 280 : maxSeasonal) * detailScale);
      geo.setDrawRange(0, activeCount);
      points.position.z = cameraZ - 8.5;

      const pAttr = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < activeCount; i++) {
        let x = pAttr.getX(i);
        let y = pAttr.getY(i);
        const s = seeds[i];

        if (overlay === 'winter-snow') {
          x += Math.sin(elapsed * 0.9 + s * 10) * dt * 0.55;
          y -= dt * (1.3 + s * 1.2) * speed;
          if (y < -10) y = 10;
        } else if (overlay === 'monsoon-rain') {
          x += dt * 1.6 * speed;
          y -= dt * (8.5 + s * 4.5) * speed;
          if (y < -10) {
            y = 10;
            x = (s - 0.5) * 32;
          }
        } else if (overlay === 'autumn-embers') {
          x += Math.cos(elapsed * 1.2 + s * 12) * dt * 0.65;
          y += dt * (1.1 + s * 1.3) * speed;
          if (y > 10) y = -10;
        } else {
          x += Math.sin(elapsed * 0.35 + s * 8) * dt * 0.25;
          y += Math.cos(elapsed * 0.3 + s * 6) * dt * 0.18;
        }
        if (x > 16) x = -16;
        if (x < -16) x = 16;
        pAttr.setXY(i, x, y);
      }
      pAttr.needsUpdate = true;
    },
  };
}
