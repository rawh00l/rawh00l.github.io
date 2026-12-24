import {
  DIRECT_LINKS,
  JOURNEY_SCENES,
  PROFILE,
  PROJECT_REELS,
  TECHNICAL_ARSENAL,
  type DirectLink,
  type ProjectReel,
  type TimelineScene,
} from './portfolioData';
import { DEFAULT_SCENE_CONFIG, type SceneConfig } from './sceneConfig';

export interface ArsenalGroup {
  group: string;
  items: string[];
}

export interface VisibleSections {
  overview: boolean;
  journey: boolean;
  projects: boolean;
  apps: boolean;
  stack: boolean;
  connect: boolean;
}

export interface SiteConfig {
  scene: SceneConfig;
  profile: typeof PROFILE;
  journey: TimelineScene[];
  projects: ProjectReel[];
  links: DirectLink[];
  arsenal: ArsenalGroup[];
  visibleSections: VisibleSections;
}

export const DEFAULT_VISIBLE_SECTIONS: VisibleSections = {
  overview: true,
  journey: true,
  projects: true,
  apps: true,
  stack: true,
  connect: true,
};

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  scene: DEFAULT_SCENE_CONFIG,
  profile: { ...PROFILE },
  journey: JOURNEY_SCENES,
  projects: PROJECT_REELS,
  links: DIRECT_LINKS,
  arsenal: TECHNICAL_ARSENAL,
  visibleSections: DEFAULT_VISIBLE_SECTIONS,
};

const SITE_OVERRIDE_KEY = 'rawh00l_full_site_config_v3';

export function mergeSiteConfig(parsed: Partial<SiteConfig>): SiteConfig {
  return {
    scene: { ...DEFAULT_SCENE_CONFIG, ...(parsed.scene || {}) },
    profile: { ...PROFILE, ...(parsed.profile || {}) },
    journey: Array.isArray(parsed.journey) && parsed.journey.length ? parsed.journey : JOURNEY_SCENES,
    projects: Array.isArray(parsed.projects) && parsed.projects.length ? parsed.projects : PROJECT_REELS,
    links: Array.isArray(parsed.links) && parsed.links.length ? parsed.links : DIRECT_LINKS,
    arsenal: Array.isArray(parsed.arsenal) && parsed.arsenal.length ? parsed.arsenal : TECHNICAL_ARSENAL,
    visibleSections: { ...DEFAULT_VISIBLE_SECTIONS, ...(parsed.visibleSections || {}) },
  };
}

export function loadLocalSiteOverride(): SiteConfig | null {
  try {
    const raw = localStorage.getItem(SITE_OVERRIDE_KEY);
    if (!raw) return null;
    return mergeSiteConfig(JSON.parse(raw) as Partial<SiteConfig>);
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
