import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TopMarquee } from './components/TopMarquee';
import { ActTitleCard } from './components/ActTitleCard';
import { ActJourney } from './components/ActJourney';
import { ActProjects } from './components/ActProjects';
import { LatestAppsSection } from './components/LatestAppsSection';
import { ActArsenalBenchmarks } from './components/ActArsenalBenchmarks';
import { ActCreditsPortal } from './components/ActCreditsPortal';
import { BottomScrubber } from './components/BottomScrubber';
import { AdminSceneStudio } from './components/AdminSceneStudio';
import { cinemaAudio } from './utils/cinemaAudio';
import { SCENE_PRESETS, type ScenePresetId, type SeasonalOverlay } from './data/sceneConfig';
import {
  DEFAULT_SITE_CONFIG,
  clearLocalSiteOverride,
  loadLocalSiteOverride,
  mergeSiteConfig,
  saveLocalSiteOverride,
  type SiteConfig,
} from './data/siteConfig';

const CinemaStage = lazy(() =>
  import('./three/CinemaStage').then((m) => ({ default: m.CinemaStage }))
);

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['act-1', 'act-2', 'act-3', 'act-apps', 'act-4', 'act-5'];

export function App() {
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const adminOpenRef = useRef(false);
  const savedScrollYRef = useRef(0);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [currentAct, setCurrentAct] = useState(0);
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [cinemaScopeOverride, setCinemaScopeOverride] = useState<boolean | null>(null);
  const [is2DPreviewOverride, setIs2DPreviewOverride] = useState(false);
  const [autoTourActive, setAutoTourActive] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => {
    const base = loadLocalSiteOverride() || DEFAULT_SITE_CONFIG;
    const params = new URLSearchParams(window.location.search);
    const presetParam = params.get('preset') as ScenePresetId | null;
    const overlayParam = params.get('overlay') as SeasonalOverlay | null;
    let scene = presetParam && SCENE_PRESETS[presetParam] ? { ...SCENE_PRESETS[presetParam].config } : base.scene;
    if (overlayParam) scene = { ...scene, seasonalOverlay: overlayParam };
    return { ...base, scene };
  });
  const [adminOpen, setAdminOpen] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === '1' || params.has('code') || window.location.hash === '#admin';
  });

  const cinemaScope = cinemaScopeOverride ?? siteConfig.scene.showLetterbox;

  // Fetch /site-config.json on mount
  const fetchLiveConfig = useCallback(async (forceApply = false) => {
    try {
      const res = await fetch(`/site-config.json?t=${Date.now()}`);
      if (!res.ok) return;
      const remote = (await res.json()) as Partial<SiteConfig>;
      const merged = mergeSiteConfig(remote);
      const params = new URLSearchParams(window.location.search);
      const presetParam = params.get('preset') as ScenePresetId | null;
      const overlayParam = params.get('overlay') as SeasonalOverlay | null;
      if (forceApply || !loadLocalSiteOverride()) {
        if (!forceApply && ((presetParam && SCENE_PRESETS[presetParam]) || overlayParam)) {
          let nextScene =
            presetParam && SCENE_PRESETS[presetParam] ? { ...SCENE_PRESETS[presetParam].config } : merged.scene;
          if (overlayParam) nextScene = { ...nextScene, seasonalOverlay: overlayParam };
          setSiteConfig({ ...merged, scene: nextScene });
        } else {
          setSiteConfig(merged);
        }
      }
    } catch {
      // fallback to DEFAULT_SITE_CONFIG
    }
  }, []);

  useEffect(() => {
    void fetchLiveConfig(false);
    // Strip tracking params (utm_*, fbclid, etc.) while preserving functional params (?preset=, ?overlay=, ?code=, ?admin=)
    const url = new URL(window.location.href);
    let dirty = false;
    for (const key of [...url.searchParams.keys()]) {
      if (key.startsWith('utm_') || ['fbclid', 'gclid', 'igshid', 'ref', 'mc_cid', 'mc_eid'].includes(key)) {
        url.searchParams.delete(key);
        dirty = true;
      }
    }
    if (dirty) {
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  }, [fetchLiveConfig]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--card-alpha', String(siteConfig.scene.glassOpacity));
    root.style.setProperty('--card-blur', `${siteConfig.scene.glassBlur}px`);
    root.style.setProperty('--grain-alpha', String(siteConfig.scene.grainOpacity));
  }, [siteConfig.scene.glassOpacity, siteConfig.scene.glassBlur, siteConfig.scene.grainOpacity]);

  // Global keyboard shortcuts: Ctrl+Shift+A (Admin), Left/Right arrows (step projects)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen((prev) => !prev);
        return;
      }
      if (
        !adminOpen &&
        currentAct === 2 &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)
      ) {
        if (e.key === 'ArrowRight') {
          setActiveReelIndex((prev) => (prev + 1) % siteConfig.projects.length);
        } else if (e.key === 'ArrowLeft') {
          setActiveReelIndex((prev) => (prev - 1 + siteConfig.projects.length) % siteConfig.projects.length);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminOpen, currentAct, siteConfig.projects.length]);

  const handleUpdateConfig = useCallback((next: SiteConfig) => {
    setSiteConfig(next);
    saveLocalSiteOverride(next);
  }, []);

  const handleResetConfig = useCallback(() => {
    clearLocalSiteOverride();
    void fetchLiveConfig(true);
  }, [fetchLiveConfig]);

  // Smooth scrolling (Lenis on desktop pointer, native momentum scrolling on mobile touch!)
  useEffect(() => {
    const isTouchOrSmall = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const updateProgress = () => {
      if (adminOpenRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;
      setScrollPercent(progress);

      const midY = window.innerHeight * 0.45;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= midY) {
            setCurrentAct(i);
            break;
          }
        }
      }
    };

    if (!isTouchOrSmall) {
      lenis = new Lenis({
        duration: 1.3,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        updateProgress();
      });
      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    } else {
      lenisRef.current = null;
    }

    SECTION_IDS.slice(1).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      gsap.fromTo(
        el,
        { opacity: 0.65, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'top 45%',
            scrub: 0.4,
          },
        }
      );
    });

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  // Bulletproof scroll lock on desktop & mobile while Admin modal is open
  useEffect(() => {
    adminOpenRef.current = adminOpen;
    if (adminOpen) {
      setAutoTourActive(false);
      savedScrollYRef.current = window.scrollY;
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollYRef.current}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.overflow = 'hidden';
    } else {
      const restoreY = savedScrollYRef.current;
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.overflow = '';
      if (restoreY > 0) {
        window.scrollTo(0, restoreY);
      }
      lenisRef.current?.start();
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.overflow = '';
      lenisRef.current?.start();
    };
  }, [adminOpen]);

  // Film-icon Slow Guided Auto-Tour (smooth continuous slow slide down the entire site)
  useEffect(() => {
    if (!autoTourActive) return;

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (window.scrollY >= maxScroll - 24) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    let rafId = 0;
    let lastTime = performance.now();
    let accumY = window.scrollY;
    const speedPxPerSec = 52; // gentle cinematic pace

    const cancelOnManualInput = () => {
      setAutoTourActive(false);
    };
    window.addEventListener('wheel', cancelOnManualInput, { passive: true, once: true });
    window.addEventListener('touchstart', cancelOnManualInput, { passive: true, once: true });

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      accumY = Math.min(limit, accumY + dt * speedPxPerSec);
      window.scrollTo(0, accumY);
      if (accumY >= limit - 2) {
        setAutoTourActive(false);
        return;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', cancelOnManualInput);
      window.removeEventListener('touchstart', cancelOnManualInput);
    };
  }, [autoTourActive]);

  const jumpToSection = useCallback((id: string) => {
    setAutoTourActive(false);
    cinemaAudio.playReelClick(480);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.45 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const replayLiftoff = useCallback(() => {
    setAutoTourActive(false);
    cinemaAudio.playReelClick(640);
    setIs2DPreviewOverride(true);
    const act1 = document.getElementById('act-1');
    const act2 = document.getElementById('act-2');
    if (act1 && lenisRef.current) {
      lenisRef.current.scrollTo(act1, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setTimeout(() => {
      setIs2DPreviewOverride(false);
      if (act2 && lenisRef.current) {
        lenisRef.current.scrollTo(act2, { duration: 2.3 });
      } else {
        act2?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 380);
  }, []);

  const toggleAudio = useCallback(() => {
    const next = cinemaAudio.toggle();
    setAudioOn(next);
  }, []);

  return (
    <div
      className="relative min-h-screen text-[#f5f5f7] overflow-x-hidden transition-colors duration-500"
      style={{ backgroundColor: siteConfig.scene.backgroundHex }}
    >
      <Suspense fallback={null}>
        <CinemaStage
          scrollProgressRef={scrollProgressRef}
          activeReelIndex={activeReelIndex}
          is2DPreviewOverride={is2DPreviewOverride}
          sceneConfig={siteConfig.scene}
        />
      </Suspense>

      <div className="theater-vignette" />
      <div className="film-grain" />
      <div className="velvet-curtain-left hidden sm:block" />
      <div className="velvet-curtain-right hidden sm:block" />

      {cinemaScope && (
        <>
          <div className="pointer-events-none fixed top-0 left-0 right-0 h-2 bg-black z-35" />
          <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-2 bg-black z-35" />
        </>
      )}

      <TopMarquee
        currentAct={currentAct}
        scrollPercent={scrollPercent}
        audioOn={audioOn}
        cinemaScope={cinemaScope}
        autoTourActive={autoTourActive}
        onToggleAutoTour={() => setAutoTourActive((v) => !v)}
        onToggleAudio={toggleAudio}
        onToggleCinemaScope={() => setCinemaScopeOverride((prev) => !(prev ?? siteConfig.scene.showLetterbox))}
        onJumpToSection={jumpToSection}
        onReplayLiftoff={replayLiftoff}
      />

      <main className="relative z-20 w-full overflow-x-clip">
        <ActTitleCard
          profile={siteConfig.profile}
          projectCount={siteConfig.projects.length}
          scrollPercent={scrollPercent}
          onStartScreening={() => jumpToSection('act-2')}
          onReplayLiftoff={replayLiftoff}
          customAnnouncement={siteConfig.scene.customAnnouncement}
        />
        {siteConfig.visibleSections.journey && <ActJourney journey={siteConfig.journey} />}
        {siteConfig.visibleSections.projects && (
          <ActProjects
            projects={siteConfig.projects}
            activeReelIndex={activeReelIndex}
            onSelectReel={setActiveReelIndex}
          />
        )}
        {siteConfig.visibleSections.apps && <LatestAppsSection />}
        {siteConfig.visibleSections.stack && <ActArsenalBenchmarks arsenal={siteConfig.arsenal} />}
        {siteConfig.visibleSections.connect && (
          <ActCreditsPortal
            profile={siteConfig.profile}
            links={siteConfig.links}
            onBackToTop={() => jumpToSection('act-1')}
          />
        )}
      </main>

      <BottomScrubber
        currentAct={currentAct}
        scrollPercent={scrollPercent}
        onJumpToSection={jumpToSection}
      />

      <AdminSceneStudio
        open={adminOpen}
        siteConfig={siteConfig}
        onChange={handleUpdateConfig}
        onResetToLive={handleResetConfig}
        onClose={() => setAdminOpen(false)}
      />
    </div>
  );
}

export default App;
