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
  cameraFov: number;
  trailOpacity: number;
  glassOpacity: number;
  glassBlur: number;
  grainOpacity: number;
  backgroundHex: string;
  accentHex: string;
  keyLightColor: string;
  rimLightColor: string;
  particleColorA: string;
  particleColorB: string;
  fogDensity: number;
  showLetterbox: boolean;
  customAnnouncement: string;
}

export const DEFAULT_SCENE_CONFIG: SceneConfig = {
  preset: 'titanium-cinema',
  entityMode: 'squadron',
  particleCount: 650,
  flightSpeed: 1.0,
  cameraFov: 46,
  trailOpacity: 0.36,
  glassOpacity: 0.56,
  glassBlur: 14,
  grainOpacity: 0.016,
  backgroundHex: '#08080b',
  accentHex: '#d4b475',
  keyLightColor: '#f5b942',
  rimLightColor: '#6be6f0',
  particleColorA: '#f5b942',
  particleColorB: '#5ce1e6',
  fogDensity: 0.025,
  showLetterbox: true,
  customAnnouncement: '',
};

export const SCENE_PRESETS: Record<ScenePresetId, { label: string; description: string; config: SceneConfig }> = {
  'titanium-cinema': {
    label: 'Titanium Cinema (Default)',
    description: 'Warm projector key light, WWII 2D-to-3D squadron, subtle dust motes.',
    config: { ...DEFAULT_SCENE_CONFIG },
  },
  'winter-arc': {
    label: 'Winter Arc',
    description: 'Crisp snowfall particles, frost-blue contrails, Arctic moonlight squadron.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'winter-arc',
      entityMode: 'winter-squadron',
      particleCount: 950,
      flightSpeed: 0.85,
      trailOpacity: 0.48,
      glassOpacity: 0.52,
      accentHex: '#93c5fd',
      keyLightColor: '#bfe7ff',
      rimLightColor: '#60a5fa',
      particleColorA: '#ffffff',
      particleColorB: '#93c5fd',
      fogDensity: 0.032,
      customAnnouncement: 'WINTER ARC • FOCUSED ON NIMCET & SYSTEMS',
    },
  },
  'neural-orbit': {
    label: 'Neural Data Orbit',
    description: '3D orbiting AI and data nodes with wireframe geodesics.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'neural-orbit',
      entityMode: 'orbital-nodes',
      particleCount: 700,
      flightSpeed: 1.1,
      glassOpacity: 0.54,
      accentHex: '#a78bfa',
      keyLightColor: '#a78bfa',
      rimLightColor: '#38bdf8',
      particleColorA: '#c084fc',
      particleColorB: '#38bdf8',
      fogDensity: 0.024,
      customAnnouncement: '',
    },
  },
  'monsoon-storm': {
    label: 'Monsoon Midnight',
    description: 'High-velocity rain streaks, cool slate lighting, dynamic storm banking.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'monsoon-storm',
      entityMode: 'squadron',
      particleCount: 1050,
      flightSpeed: 1.45,
      trailOpacity: 0.44,
      glassOpacity: 0.58,
      accentHex: '#38bdf8',
      keyLightColor: '#94a3b8',
      rimLightColor: '#22d3ee',
      particleColorA: '#cbd5e1',
      particleColorB: '#38bdf8',
      fogDensity: 0.036,
      customAnnouncement: '',
    },
  },
  'solar-eclipse': {
    label: 'Solar Eclipse Minimal',
    description: 'Low-GPU ambient particle field with warm amber corona.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'solar-eclipse',
      entityMode: 'minimal-particles',
      particleCount: 320,
      flightSpeed: 0.65,
      glassOpacity: 0.55,
      accentHex: '#fdba74',
      keyLightColor: '#fb923c',
      rimLightColor: '#e2e8f0',
      particleColorA: '#fdba74',
      particleColorB: '#f5f5f7',
      fogDensity: 0.02,
      customAnnouncement: '',
    },
  },
};
