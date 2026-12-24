import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TopMarquee } from './components/TopMarquee';
import { ActTitleCard } from './components/ActTitleCard';
import { ActJourney } from './components/ActJourney';
import { ActProjects } from './components/ActProjects';
import { ActArsenalBenchmarks } from './components/ActArsenalBenchmarks';
import { ActCreditsPortal } from './components/ActCreditsPortal';
import { BottomScrubber } from './components/BottomScrubber';
import { cinemaAudio } from './utils/cinemaAudio';

const CinemaStage = lazy(() =>
  import('./three/CinemaStage').then((m) => ({ default: m.CinemaStage }))
);

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['act-1', 'act-2', 'act-3', 'act-4', 'act-5'];

export function App() {
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [currentAct, setCurrentAct] = useState(0);
  const [activeReelIndex, setActiveReelIndex] = useState(8); // Highlight flagship MLPocr or start at 0? Let's start at Reel 01 so sequence is chronological!
  const [audioOn, setAudioOn] = useState(false);
  const [cinemaScope, setCinemaScope] = useState(true);
  const [is2DPreviewOverride, setIs2DPreviewOverride] = useState(false);

  // Start at Reel 01 (index 0) for chronological story order
  useEffect(() => {
    setActiveReelIndex(0);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;
      setScrollPercent(progress);

      // Determine active Act based on viewport center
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

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      updateProgress();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Subtle GSAP reveal animations for section containers
    SECTION_IDS.slice(1).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      gsap.fromTo(
        el,
        { opacity: 0.45, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            end: 'top 35%',
            scrub: 0.5,
          },
        }
      );
    });

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      gsap.ticker.remove(tick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const jumpToSection = useCallback((id: string) => {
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
    <div className="relative min-h-screen bg-[#06070a] text-[#f4efe6] overflow-x-hidden">
      {/* Persistent 3D WebGL Cinema Stage & 2D->3D WWII Squadron */}
      <Suspense fallback={null}>
        <CinemaStage
          scrollProgressRef={scrollProgressRef}
          activeReelIndex={activeReelIndex}
          is2DPreviewOverride={is2DPreviewOverride}
        />
      </Suspense>

      {/* Movie Theater Atmospheric Layers */}
      <div className="theater-vignette" />
      <div className="film-grain" />
      <div className="velvet-curtain-left hidden sm:block" />
      <div className="velvet-curtain-right hidden sm:block" />

      {/* 2.39:1 Anamorphic Letterbox Bars */}
      {cinemaScope && (
        <>
          <div className="pointer-events-none fixed top-0 left-0 right-0 h-2 bg-black z-35" />
          <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-2 bg-black z-35" />
        </>
      )}

      {/* Top Cinema Marquee HUD */}
      <TopMarquee
        currentAct={currentAct}
        scrollPercent={scrollPercent}
        audioOn={audioOn}
        cinemaScope={cinemaScope}
        onToggleAudio={toggleAudio}
        onToggleCinemaScope={() => setCinemaScope((v) => !v)}
        onJumpToSection={jumpToSection}
        onReplayLiftoff={replayLiftoff}
      />

      {/* Sequential 5-Act Screening */}
      <main className="relative z-20 w-full overflow-x-clip">
        <ActTitleCard
          scrollPercent={scrollPercent}
          onStartScreening={() => jumpToSection('act-2')}
          onReplayLiftoff={replayLiftoff}
        />
        <ActJourney />
        <ActProjects
          activeReelIndex={activeReelIndex}
          onSelectReel={setActiveReelIndex}
        />
        <ActArsenalBenchmarks />
        <ActCreditsPortal onBackToTop={() => jumpToSection('act-1')} />
      </main>

      {/* Bottom Filmstrip Scrubber */}
      <BottomScrubber
        currentAct={currentAct}
        scrollPercent={scrollPercent}
        onJumpToSection={jumpToSection}
      />
    </div>
  );
}

export default App;
