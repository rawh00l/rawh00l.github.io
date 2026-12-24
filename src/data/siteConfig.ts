import {
  DIRECT_LINKS,
  JOURNEY_SCENES,
  PROFILE,
  PROJECT_REELS,
  type DirectLink,
  type ProjectReel,
  type TimelineScene,
} from './portfolioData';
import { DEFAULT_SCENE_CONFIG, type SceneConfig } from './sceneConfig';

export interface SiteConfig {
  scene: SceneConfig;
  profile: typeof PROFILE;
  journey: TimelineScene[];
  projects: ProjectReel[];
  links: DirectLink[];
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  scene: DEFAULT_SCENE_CONFIG,
  profile: { ...PROFILE },
  journey: JOURNEY_SCENES,
  projects: PROJECT_REELS,
  links: DIRECT_LINKS,
};

const SITE_OVERRIDE_KEY = 'rawh00l_full_site_config_v2';

export function loadLocalSiteOverride(): SiteConfig | null {
  try {
    const raw = localStorage.getItem(SITE_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      scene: { ...DEFAULT_SCENE_CONFIG, ...(parsed.scene || {}) },
      profile: { ...PROFILE, ...(parsed.profile || {}) },
      journey: Array.isArray(parsed.journey) && parsed.journey.length ? parsed.journey : JOURNEY_SCENES,
      projects: Array.isArray(parsed.projects) && parsed.projects.length ? parsed.projects : PROJECT_REELS,
      links: Array.isArray(parsed.links) && parsed.links.length ? parsed.links : DIRECT_LINKS,
    };
  } catch {
    return null;
  }
}

export function saveLocalSiteOverride(cfg: SiteConfig): void {
  try {
    localStorage.setItem(SITE_OVERRIDE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLocalSiteOverride(): void {
  try {
    localStorage.removeItem(SITE_OVERRIDE_KEY);
  } catch {
    // ignore
  }
}
