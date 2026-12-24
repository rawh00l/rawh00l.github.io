export type ScenePresetId =
  | 'titanium-cinema'
  | 'winter-arc'
  | 'neural-orbit'
  | 'monsoon-storm'
  | 'solar-eclipse';

export type EntityMode = 'squadron' | 'winter-squadron' | 'orbital-nodes' | 'minimal-particles';

export interface SceneConfig {
  preset: ScenePresetId;
  entityMode: EntityMode;
  particleCount: number;
  flightSpeed: number;
  glassOpacity: number;
  keyLightColor: string;
  rimLightColor: string;
  particleColorA: string;
  particleColorB: string;
  fogDensity: number;
  customAnnouncement: string;
}

export const DEFAULT_SCENE_CONFIG: SceneConfig = {
  preset: 'titanium-cinema',
  entityMode: 'squadron',
  particleCount: 650,
  flightSpeed: 1.0,
  glassOpacity: 0.56,
  keyLightColor: '#f5b942',
  rimLightColor: '#6be6f0',
  particleColorA: '#f5b942',
  particleColorB: '#5ce1e6',
  fogDensity: 0.025,
  customAnnouncement: '',
};

export const SCENE_PRESETS: Record<ScenePresetId, { label: string; description: string; config: SceneConfig }> = {
  'titanium-cinema': {
    label: 'Titanium Cinema (Default)',
    description: 'Warm projector key light, WWII 2D→3D squadron, subtle dust motes.',
    config: { ...DEFAULT_SCENE_CONFIG },
  },
  'winter-arc': {
    label: 'Winter Arc ❄️',
    description: 'Crisp snowfall particles, frost-blue contrails, Arctic moonlight squadron.',
    config: {
      preset: 'winter-arc',
      entityMode: 'winter-squadron',
      particleCount: 950,
      flightSpeed: 0.85,
      glassOpacity: 0.52,
      keyLightColor: '#bfe7ff',
      rimLightColor: '#60a5fa',
      particleColorA: '#ffffff',
      particleColorB: '#93c5fd',
      fogDensity: 0.032,
      customAnnouncement: 'WINTER ARC • FOCUSED ON NIMCET & SYSTEMS',
    },
  },
  'neural-orbit': {
    label: 'Neural Data Orbit 🧠',
    description: '3D orbiting AI/data nodes and wireframe geodesics for Data Science focus.',
    config: {
      preset: 'neural-orbit',
      entityMode: 'orbital-nodes',
      particleCount: 700,
      flightSpeed: 1.1,
      glassOpacity: 0.54,
      keyLightColor: '#a78bfa',
      rimLightColor: '#38bdf8',
      particleColorA: '#c084fc',
      particleColorB: '#38bdf8',
      fogDensity: 0.024,
      customAnnouncement: '',
    },
  },
  'monsoon-storm': {
    label: 'Monsoon Midnight ⚡',
    description: 'High-velocity rain streaks, cool slate lighting, dramatic storm banking.',
    config: {
      preset: 'monsoon-storm',
      entityMode: 'squadron',
      particleCount: 1050,
      flightSpeed: 1.45,
      glassOpacity: 0.58,
      keyLightColor: '#94a3b8',
      rimLightColor: '#22d3ee',
      particleColorA: '#cbd5e1',
      particleColorB: '#38bdf8',
      fogDensity: 0.036,
      customAnnouncement: '',
    },
  },
  'solar-eclipse': {
    label: 'Solar Eclipse Minimal 🌑',
    description: 'Ultra-optimized low-GPU ambient particles with warm amber corona.',
    config: {
      preset: 'solar-eclipse',
      entityMode: 'minimal-particles',
      particleCount: 320,
      flightSpeed: 0.65,
      glassOpacity: 0.55,
      keyLightColor: '#fb923c',
      rimLightColor: '#e2e8f0',
      particleColorA: '#fdba74',
      particleColorB: '#f5f5f7',
      fogDensity: 0.02,
      customAnnouncement: '',
    },
  },
};

const LOCAL_STORAGE_KEY = 'rawh00l_scene_config_v1';

export function loadLocalSceneOverride(): SceneConfig | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return { ...DEFAULT_SCENE_CONFIG, ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

export function saveLocalSceneOverride(cfg: SceneConfig): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLocalSceneOverride(): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore
  }
}
