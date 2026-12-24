import type { QualityMode } from '../utils/devicePerformance';

export type ScenePresetId =
  | 'titanium-cinema'
  | 'winter-arc'
  | 'vishnu-cosmic-chakra'
  | 'thor-golden-lightning'
  | 'spider-web-matrix'
  | 'stark-arc-hud'
  | 'doctor-strange-portal'
  | 'quantum-realm-tunnel'
  | 'vibranium-sand'
  | 'neural-orbit'
  | 'solar-orrery'
  | 'cyber-wave'
  | 'dna-helix'
  | 'aurora-winter'
  | 'monsoon-storm'
  | 'solar-eclipse';

export type EntityMode =
  | 'squadron'
  | 'winter-squadron'
  | 'vishnu-cosmic-chakra'
  | 'thor-golden-lightning'
  | 'spider-web-matrix'
  | 'stark-arc-hud'
  | 'doctor-strange-portal'
  | 'quantum-realm-tunnel'
  | 'vibranium-sand'
  | 'orbital-nodes'
  | 'solar-orrery'
  | 'cyber-grid-wave'
  | 'dna-helix'
  | 'aurora-ribbons'
  | 'minimal-particles';

export type SeasonalOverlay =
  | 'none'
  | 'winter-snow'
  | 'monsoon-rain'
  | 'autumn-embers'
  | 'cosmic-stardust'
  | 'aurora-veil';

export const SEASONAL_OVERLAY_OPTIONS: Array<{ id: SeasonalOverlay; label: string; summary: string }> = [
  { id: 'none', label: 'Off (Base Scene)', summary: 'Only the selected 3D hero/space scene renders.' },
  { id: 'winter-snow', label: 'Winter Snowfall', summary: 'Gentle drifting 3D snow crystals layered on top of any animation.' },
  { id: 'monsoon-rain', label: 'Monsoon Rain', summary: 'High-velocity rain streaks layered across the foreground/sky.' },
  { id: 'autumn-embers', label: 'Golden Embers', summary: 'Warm glowing embers rising upwards around your active scene.' },
  { id: 'cosmic-stardust', label: 'Cosmic Stardust', summary: 'Shimmering deep-space bokeh particles drifting in parallax.' },
  { id: 'aurora-veil', label: 'Aurora Veil', summary: 'Translucent northern-lights ribbon undulating behind the stage.' },
];

export interface SceneConfig {
  preset: ScenePresetId;
  entityMode: EntityMode;
  seasonalOverlay: SeasonalOverlay;
  qualityMode: QualityMode;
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
  seasonalOverlay: 'none',
  qualityMode: 'auto',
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

export const PREBUILT_ENTITY_MODES: Array<{ id: EntityMode; label: string; summary: string }> = [
  { id: 'squadron', label: 'WWII Fighter Squadron (2D to 3D)', summary: 'Contoured aircraft lifting from 2D blueprint into 3D banked flight.' },
  { id: 'winter-squadron', label: 'Winter Arc Squadron + Snowfall', summary: 'Arctic fighter formation with frost contrails and falling snow.' },
  { id: 'vishnu-cosmic-chakra', label: 'Lord Vishnu Cosmic Entity & Sudarshan Chakra', summary: 'Ramayana epic scale: colossal backlit Vishnu cosmic silhouette with 18-ray golden Sudarshan Chakra.' },
  { id: 'thor-golden-lightning', label: 'Thor Bifrost & Golden Lightning', summary: 'Wakanda Bifrost sky beam, Stormbreaker drop, volumetric golden lightning & Iron Man contrast.' },
  { id: 'spider-web-matrix', label: 'Spider-Man Sony-Style Web Swing', summary: 'Dynamic human-proportioned Spider-Man silhouette swinging through a 3D skyline web canyon.' },
  { id: 'stark-arc-hud', label: 'Iron Man Mark-85 & Jarvis HUD', summary: 'Armored Mark-85 helmet/chest centerpiece with Arc Reactor core & holographic HUD.' },
  { id: 'doctor-strange-portal', label: 'Sling-Ring Mirror Portal', summary: '2D mystic mandala unfolding into spinning spark rings & Mirror Dimension shards.' },
  { id: 'quantum-realm-tunnel', label: 'Quantum Hyperspace Tunnel', summary: 'Concentric 2D rings expanding into a rushing 3D time-tunnel vortex.' },
  { id: 'vibranium-sand', label: 'Wakanda Vibranium Sand & Black Panther', summary: 'Kinetic Vibranium sand crests backed by a responsive glowing Black Panther silhouette.' },
  { id: 'solar-orrery', label: 'Detailed Planetary Solar System', summary: 'Sun corona shader, procedural Mars/Earth+Moon/Jupiter/Saturn Cassini rings & asteroid belt.' },
  { id: 'dna-helix', label: 'Data / Bio Double Helix (2D to 3D)', summary: '2D ladder morphing into a rotating 3D glowing double helix.' },
  { id: 'cyber-grid-wave', label: 'Topographic Wave Terrain (2D to 3D)', summary: 'Flat grid extruding into a flowing 3D elevation landscape.' },
  { id: 'aurora-ribbons', label: 'Aurora Borealis Ribbons', summary: 'Shimmering multi-wave northern lights curtains overhead.' },
  { id: 'orbital-nodes', label: 'Orbital AI / Data Nodes', summary: 'Geodesic neural core with orbiting telemetry satellites.' },
  { id: 'minimal-particles', label: 'Minimal Ambient Particles', summary: 'Low-GPU floating ambient field with clean background focus.' },
];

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
      seasonalOverlay: 'winter-snow',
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
  'vishnu-cosmic-chakra': {
    label: 'Lord Vishnu Cosmic Chakra (Ramayana Epic)',
    description: 'Celestial Sudarshan Chakra, 12-petal lotus mandala & cosmic blue aura.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'vishnu-cosmic-chakra',
      entityMode: 'vishnu-cosmic-chakra',
      particleCount: 950,
      flightSpeed: 0.9,
      glassOpacity: 0.54,
      accentHex: '#f5b942',
      keyLightColor: '#fbbf24',
      rimLightColor: '#38bdf8',
      particleColorA: '#fde68a',
      particleColorB: '#60a5fa',
      fogDensity: 0.022,
      customAnnouncement: '',
    },
  },
  'thor-golden-lightning': {
    label: 'Thor Bifrost Entry vs Iron Man Contrast',
    description: 'Bifrost sky pillar, 3D Stormbreaker drop, volumetric golden lightning & Iron Man Arc rings.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'thor-golden-lightning',
      entityMode: 'thor-golden-lightning',
      particleCount: 900,
      flightSpeed: 1.35,
      glassOpacity: 0.54,
      accentHex: '#facc15',
      keyLightColor: '#facc15',
      rimLightColor: '#38bdf8',
      particleColorA: '#fde047',
      particleColorB: '#ef4444',
      fogDensity: 0.025,
      customAnnouncement: '',
    },
  },
  'spider-web-matrix': {
    label: 'Spider-Man 3D Web Matrix',
    description: 'Tensile web strands stretching in 3D with crimson & electric-blue pulses.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'spider-web-matrix',
      entityMode: 'spider-web-matrix',
      particleCount: 700,
      flightSpeed: 1.15,
      glassOpacity: 0.54,
      accentHex: '#ef4444',
      keyLightColor: '#ef4444',
      rimLightColor: '#3b82f6',
      particleColorA: '#f87171',
      particleColorB: '#60a5fa',
      fogDensity: 0.024,
      customAnnouncement: '',
    },
  },
  'doctor-strange-portal': {
    label: 'Sling-Ring Mirror Portal (MCU)',
    description: 'Swirling amber spark portal rings & floating Mirror Dimension shards.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'doctor-strange-portal',
      entityMode: 'doctor-strange-portal',
      particleCount: 950,
      flightSpeed: 1.15,
      glassOpacity: 0.54,
      accentHex: '#fb923c',
      keyLightColor: '#ff7b1c',
      rimLightColor: '#fde047',
      particleColorA: '#ff8c24',
      particleColorB: '#fef08a',
      fogDensity: 0.026,
      customAnnouncement: '',
    },
  },
  'quantum-realm-tunnel': {
    label: 'Quantum Hyperspace Tunnel (MCU)',
    description: 'Time-heist quantum vortex rushing past in crimson, gold & cyan.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'quantum-realm-tunnel',
      entityMode: 'quantum-realm-tunnel',
      particleCount: 1100,
      flightSpeed: 1.35,
      glassOpacity: 0.52,
      accentHex: '#38bdf8',
      keyLightColor: '#f43f5e',
      rimLightColor: '#22d3ee',
      particleColorA: '#fb7185',
      particleColorB: '#38bdf8',
      fogDensity: 0.022,
      customAnnouncement: '',
    },
  },
  'stark-arc-hud': {
    label: 'Stark Holographic Arc HUD (MCU)',
    description: 'Counter-rotating cyan HUD gyroscopes separating in 3D space.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'stark-arc-hud',
      entityMode: 'stark-arc-hud',
      particleCount: 650,
      flightSpeed: 1.0,
      glassOpacity: 0.52,
      accentHex: '#38bdf8',
      keyLightColor: '#38bdf8',
      rimLightColor: '#bae6fd',
      particleColorA: '#38bdf8',
      particleColorB: '#e0f2fe',
      fogDensity: 0.022,
      customAnnouncement: '',
    },
  },
  'vibranium-sand': {
    label: 'Wakanda Vibranium Sand (MCU)',
    description: 'Kinetic violet-indigo magnetic particle field and energy crests.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'vibranium-sand',
      entityMode: 'vibranium-sand',
      particleCount: 1000,
      flightSpeed: 1.05,
      glassOpacity: 0.54,
      accentHex: '#a855f7',
      keyLightColor: '#a855f7',
      rimLightColor: '#e879f9',
      particleColorA: '#c084fc',
      particleColorB: '#818cf8',
      fogDensity: 0.026,
      customAnnouncement: '',
    },
  },
  'aurora-winter': {
    label: 'Aurora Borealis Winter',
    description: 'Flowing emerald-cyan aurora curtains with gentle winter snowfall.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'aurora-winter',
      entityMode: 'aurora-ribbons',
      seasonalOverlay: 'winter-snow',
      particleCount: 800,
      flightSpeed: 0.9,
      glassOpacity: 0.50,
      accentHex: '#5eead4',
      keyLightColor: '#34d399',
      rimLightColor: '#38bdf8',
      particleColorA: '#a7f3d0',
      particleColorB: '#7dd3fc',
      fogDensity: 0.028,
      customAnnouncement: '',
    },
  },
  'solar-orrery': {
    label: 'Cosmic Solar Orrery',
    description: '2D astronomical diagram tilting into a 3D ringed planetary system.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'solar-orrery',
      entityMode: 'solar-orrery',
      particleCount: 850,
      flightSpeed: 0.95,
      glassOpacity: 0.54,
      accentHex: '#fcd34d',
      keyLightColor: '#fbbf24',
      rimLightColor: '#60a5fa',
      particleColorA: '#fef3c7',
      particleColorB: '#93c5fd',
      fogDensity: 0.02,
      customAnnouncement: '',
    },
  },
  'cyber-wave': {
    label: 'Topographic Data Wave',
    description: '2D CAD wireframe unfolding into an undulating 3D wave terrain.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'cyber-wave',
      entityMode: 'cyber-grid-wave',
      particleCount: 500,
      flightSpeed: 1.05,
      glassOpacity: 0.54,
      accentHex: '#38bdf8',
      keyLightColor: '#38bdf8',
      rimLightColor: '#818cf8',
      particleColorA: '#38bdf8',
      particleColorB: '#a5b4fc',
      fogDensity: 0.026,
      customAnnouncement: '',
    },
  },
  'dna-helix': {
    label: 'Neural Double Helix',
    description: 'Rotating 3D double-helix strand celebrating Data Science & AI.',
    config: {
      ...DEFAULT_SCENE_CONFIG,
      preset: 'dna-helix',
      entityMode: 'dna-helix',
      particleCount: 600,
      flightSpeed: 1.0,
      glassOpacity: 0.54,
      accentHex: '#c084fc',
      keyLightColor: '#c084fc',
      rimLightColor: '#22d3ee',
      particleColorA: '#e9d5ff',
      particleColorB: '#67e8f9',
      fogDensity: 0.024,
      customAnnouncement: '',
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
      seasonalOverlay: 'monsoon-rain',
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
