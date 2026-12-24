import { useEffect, useRef, useState } from 'react';
import type { ProjectReel } from '../data/portfolioData';
import { Clapperboard, ExternalLink, LayoutGrid, Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { cinemaAudio } from '../utils/cinemaAudio';

interface ActProjectsProps {
  projects: ProjectReel[];
  activeReelIndex: number;
  onSelectReel: (idx: number) => void;
}

export function ActProjects({ projects, activeReelIndex, onSelectReel }: ActProjectsProps) {
  const [viewMode, setViewMode] = useState<'screening' | 'matrix'>('screening');
  const [autoPlay, setAutoPlay] = useState(false);
  const screenCardRef = useRef<HTMLDivElement | null>(null);
  const safeIdx = Math.min(activeReelIndex, Math.max(0, projects.length - 1));
  const current = projects[safeIdx];

  useEffect(() => {
    if (!autoPlay || viewMode !== 'screening' || projects.length === 0) return;
    const timer = setInterval(() => {
      onSelectReel((safeIdx + 1) % projects.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [autoPlay, viewMode, safeIdx, projects.length, onSelectReel]);

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = screenCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    el.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const resetCardTilt = () => {
    if (screenCardRef.current) {
      screenCardRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    }
  };

  const selectReel = (idx: number) => {
    cinemaAudio.playReelClick(520 + idx * 24);
    onSelectReel(idx);
  };

  return (
    <section id="act-3" className="relative min-h-screen py-28 px-4 sm:px-8 flex items-center scroll-mt-20">
      <div className="mx-auto max-w-7xl w-full space-y-8">
        {/* Header + Mode Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#a1a1a6] uppercase mb-2">
              <Clapperboard className="h-4 w-4 text-[#d4b475]" />
              <span>ACT III // CHRONOLOGICAL PROJECT SERIES</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#f5f5f7]">
              SEQUENTIAL WORK: <span className="text-[#a1a1a6]">{projects.length} SHIPPED BUILDS</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAutoPlay((v) => !v)}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-mono-tech backdrop-blur-md transition-colors ${
                autoPlay
                  ? 'border-white/40 bg-white/15 text-[#f5f5f7]'
                  : 'border-white/15 bg-white/[0.04] text-[#d1d1d6] hover:bg-white/10'
              }`}
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoPlay ? 'Pause Auto-Play' : 'Auto-Play Series'}</span>
            </button>

            <button
              onClick={() => setViewMode(viewMode === 'screening' ? 'matrix' : 'screening')}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] backdrop-blur-md px-4 py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{viewMode === 'screening' ? 'View All 10' : 'Single View'}</span>
            </button>
          </div>
        </div>

        {/* Horizontal Chronological Timeline Tabs */}
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex gap-2 min-w-full">
            {projects.map((reel, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={reel.reelNumber}
                  onClick={() => {
                    selectReel(idx);
                    if (viewMode === 'matrix') setViewMode('screening');
                  }}
                  className={`cursor-pointer shrink-0 rounded-xl px-3.5 py-2.5 text-left border backdrop-blur-md transition-all ${
                    active
                      ? 'bg-white/[0.11] border-white/40 shadow-[0_8px_24px_rgba(0,0,0,0.35)]'
                      : 'bg-white/[0.025] border-white/10 hover:border-white/25 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-wider text-[#a1a1a6]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: reel.accentColor }}
                    />
                    <span>{reel.reelNumber} • {reel.date}</span>
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#f5f5f7] max-w-[140px] truncate">
                    {reel.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* View A: Frosted Glass Stage */}
        {viewMode === 'screening' ? (
          <div
            ref={screenCardRef}
            onMouseMove={handleCardMove}
            onMouseLeave={resetCardTilt}
            className="cinema-card rounded-3xl p-6 sm:p-10 transition-transform duration-200 ease-out relative overflow-hidden"
          >
            <div className="sprocket-strip absolute top-0 left-0 right-0 opacity-60" />
            <div className="sprocket-strip absolute bottom-0 left-0 right-0 opacity-60" />

            {/* Subtle Ambient Glow */}
            <div
              className="pointer-events-none absolute -top-28 -right-28 h-72 w-72 rounded-full blur-[110px] opacity-12"
              style={{ backgroundColor: current.accentColor }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2 pb-2">
              {/* Left: Clean Apple-Style Project Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/12 p-6 bg-white/[0.03] backdrop-blur-md relative overflow-hidden">
                  <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#a1a1a6]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: current.accentColor }}
                      />
                      {current.reelNumber} OF {projects.length}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[#e5e5ea]">{current.date}</span>
                  </div>

                  <div className="mt-8 mb-6">
                    <div className="inline-block font-mono-tech text-[10px] tracking-[0.2em] px-2.5 py-1 rounded-full border border-white/15 bg-white/[0.05] text-[#d1d1d6] mb-3">
                      {current.badgeText}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#f5f5f7] leading-tight">
                      {current.title}
                    </h3>
                    <p className="mt-2 text-xs font-mono-tech uppercase tracking-wider text-[#8e8e93]">
                      {current.genre}
                    </p>
                  </div>

                  {/* Direct 1-Click Links */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2.5">
                    {current.liveUrl && (
                      <a
                        href={current.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={current.liveLabel || 'Launch Live App'}
                        title={current.liveLabel || 'Launch Live App'}
                        className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] p-2.5 sm:px-4 sm:py-2 text-xs font-semibold text-[#08080b] hover:bg-white transition-transform hover:scale-[1.02]"
                      >
                        <span className="hidden sm:inline">{current.liveLabel || 'Launch Live App'}</span>
                        <ExternalLink className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                      </a>
                    )}
                    <a
                      href={current.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub Repository"
                      title="GitHub Repository"
                      className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] p-2.5 sm:px-4 sm:py-2 text-xs font-medium text-[#f5f5f7] hover:bg-white/10 transition-colors"
                    >
                      <GitHubIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                      <span className="hidden sm:inline">GitHub</span>
                      <ExternalLink className="hidden sm:inline h-3 w-3 opacity-70" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Right: Narrative, Architecture & Tech Stack */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <div className="font-mono-tech text-xs text-[#d1d1d6] tracking-wider uppercase">
                    {current.tagline}
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base text-[#b4b4ba] leading-relaxed">
                    {current.narrative}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#8e8e93]">
                    TECHNICAL BREAKDOWN
                  </div>
                  {current.architecture.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 text-sm text-[#e5e5ea]"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: current.accentColor }}
                      />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {current.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech text-[11px] px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/12 text-[#d1d1d6]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <button
                    onClick={() => selectReel((safeIdx - 1 + projects.length) % projects.length)}
                    className="cursor-pointer active:scale-[0.97] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-mono-tech text-[#e5e5ea] hover:bg-white/10"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>
                  <span className="font-mono-tech text-xs text-[#8e8e93]">
                    {safeIdx + 1} / {projects.length}
                  </span>
                  <button
                    onClick={() => selectReel((safeIdx + 1) % projects.length)}
                    className="cursor-pointer active:scale-[0.97] inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-mono-tech font-semibold text-[#08080b] hover:bg-white"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* View B: All Projects Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((reel, idx) => (
              <div
                key={reel.reelNumber}
                className="cinema-card rounded-2xl p-5 flex flex-col justify-between hover:border-white/30 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#a1a1a6]">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: reel.accentColor }}
                      />
                      {reel.reelNumber} • {reel.date}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/[0.05] text-[#d1d1d6]">{reel.badgeText}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#f5f5f7]">{reel.title}</h3>
                  <p className="mt-1 text-xs text-[#d1d1d6]">{reel.tagline}</p>
                  <p className="mt-2.5 text-xs text-[#98989d] leading-relaxed">{reel.narrative}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      selectReel(idx);
                      setViewMode('screening');
                    }}
                    className="cursor-pointer text-xs font-mono-tech text-[#e5e5ea] hover:underline"
                  >
                    Inspect Project →
                  </button>
                  <div className="flex items-center gap-2">
                    {reel.liveUrl && (
                      <a
                        href={reel.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={reel.liveLabel || 'Live Demo'}
                        title={reel.liveLabel || 'Live Demo'}
                        className="inline-flex items-center gap-1 rounded-full bg-[#f5f5f7] p-2 sm:px-2.5 sm:py-1 text-[11px] font-semibold text-[#08080b]"
                      >
                        <span className="hidden sm:inline">Live</span> <ExternalLink className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                      </a>
                    )}
                    <a
                      href={reel.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub Code"
                      title="GitHub Code"
                      className="inline-flex items-center gap-1 rounded-full border border-white/18 bg-white/[0.04] p-2 sm:px-2.5 sm:py-1 text-[11px] text-[#f5f5f7] hover:bg-white/10"
                    >
                      <span className="hidden sm:inline">Code</span> <GitHubIcon className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
