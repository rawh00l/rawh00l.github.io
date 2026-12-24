export type DeviceTier = 'lite' | 'balanced' | 'ultra';
export type QualityMode = 'auto' | DeviceTier;

export interface AdaptiveProfile {
  tier: DeviceTier;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  minDpr: number;
  maxDpr: number;
  targetFps: number;
  particleFactor: number;
  textureSize: number;
  antialias: boolean;
}

/**
 * Probes CPU cores, device memory, save-data preference, and WebGL caps
 * to pick an intelligent baseline rendering profile for the user's hardware.
 */
export function detectDeviceProfile(
  qualityMode: QualityMode = 'auto',
  gl?: WebGLRenderingContext | WebGL2RenderingContext | null
): AdaptiveProfile {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const isMobile = width < 768;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

  const nav = (typeof navigator !== 'undefined' ? navigator : {}) as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const cores = nav.hardwareConcurrency ?? (isMobile ? 4 : 8);
  const memoryGb = nav.deviceMemory ?? (isMobile ? 4 : 8);
  const saveData = nav.connection?.saveData === true;

  let maxTex = 4096;
  if (gl) {
    try {
      maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;
    } catch {
      maxTex = 2048;
    }
  }

  let tier: DeviceTier;
  if (qualityMode !== 'auto') {
    tier = qualityMode;
  } else if (prefersReducedMotion || saveData || memoryGb <= 2 || cores <= 2 || maxTex < 2048) {
    tier = 'lite';
  } else if (isMobile || memoryGb <= 4 || cores <= 4) {
    tier = 'balanced';
  } else {
    tier = 'ultra';
  }

  if (tier === 'lite') {
    return {
      tier,
      isMobile,
      prefersReducedMotion,
      minDpr: 0.65,
      maxDpr: Math.min(dpr, 1.1),
      targetFps: 38,
      particleFactor: 0.42,
      textureSize: 256,
      antialias: false,
    };
  }

  if (tier === 'balanced') {
    return {
      tier,
      isMobile,
      prefersReducedMotion,
      minDpr: 0.75,
      maxDpr: Math.min(dpr, isMobile ? 1.45 : 1.65),
      targetFps: 45,
      particleFactor: isMobile ? 0.65 : 0.85,
      textureSize: 512,
      antialias: !isMobile,
    };
  }

  return {
    tier: 'ultra',
    isMobile,
    prefersReducedMotion,
    minDpr: 0.9,
    maxDpr: Math.min(dpr, 2.0),
    targetFps: 50,
    particleFactor: 1.0,
    textureSize: 512,
    antialias: true,
  };
}

/**
 * Dynamically tunes renderer DPR and detail multiplier based on live measured FPS
 * so low-end phones remain fluid while capable GPUs stay razor sharp.
 */
export class AdaptiveFpsController {
  private profile: AdaptiveProfile;
  private frames = 0;
  private lastSample = 0;
  public currentDpr: number;
  public detailScale = 1.0;

  constructor(profile: AdaptiveProfile) {
    this.profile = profile;
    this.currentDpr = profile.maxDpr;
    this.lastSample = typeof performance !== 'undefined' ? performance.now() : 0;
  }

  updateProfile(profile: AdaptiveProfile): void {
    this.profile = profile;
    this.currentDpr = Math.min(Math.max(this.currentDpr, profile.minDpr), profile.maxDpr);
  }

  sample(now: number): { changed: boolean; dpr: number; detailScale: number } {
    this.frames++;
    const elapsed = now - this.lastSample;
    if (elapsed < 950) {
      return { changed: false, dpr: this.currentDpr, detailScale: this.detailScale };
    }

    const fps = (this.frames * 1000) / elapsed;
    this.frames = 0;
    this.lastSample = now;

    const prevDpr = this.currentDpr;
    const prevDetail = this.detailScale;

    if (fps < this.profile.targetFps - 4) {
      this.currentDpr = Math.max(this.profile.minDpr, Number((this.currentDpr - 0.14).toFixed(2)));
      this.detailScale = Math.max(0.5, Number((this.detailScale - 0.15).toFixed(2)));
    } else if (fps > 56) {
      this.currentDpr = Math.min(this.profile.maxDpr, Number((this.currentDpr + 0.08).toFixed(2)));
      this.detailScale = Math.min(1.0, Number((this.detailScale + 0.1).toFixed(2)));
    }

    return {
      changed: prevDpr !== this.currentDpr || prevDetail !== this.detailScale,
      dpr: this.currentDpr,
      detailScale: this.detailScale,
    };
  }
}
