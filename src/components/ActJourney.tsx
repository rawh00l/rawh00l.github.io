import { useState } from 'react';
import type { TimelineScene } from '../data/portfolioData';
import { Compass, GraduationCap, Trophy, GitBranch, Target, ChevronRight, PlaneLanding } from 'lucide-react';

const SCENE_ICONS = [Trophy, GraduationCap, Trophy, GitBranch, Target];

interface ActJourneyProps {
  journey: TimelineScene[];
}

export function ActJourney({ journey }: ActJourneyProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = Math.min(activeIdx, Math.max(0, journey.length - 1));
  const current = journey[safeIdx];
  const Icon = SCENE_ICONS[safeIdx] || Compass;

  return (
    <section id="act-2" className="relative py-16 sm:py-28 pb-24 sm:pb-28 px-4 sm:px-8 flex items-center scroll-mt-20">
      <div className="mx-auto max-w-7xl w-full space-y-6 sm:space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] sm:text-xs tracking-[0.2em] text-[#adadb6] uppercase mb-1.5">
              <PlaneLanding className="h-4 w-4 text-[#d4b475]" />
              <span>ACT II // ACADEMIC JOURNEY</span>
            </div>
            <h2 className="font-display text-2xl sm:text-5xl font-bold text-[#f5f5f7]">
              ORIGIN &amp; <span className="text-[#c7c7cc]">ACADEMIC PATH</span>
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-[#c7c7cc]">
            Step-by-step progression from early coding wins and BCA (Data Science) at Allahabad University to targeting top NITs via NIMCET 2027.
          </p>
        </div>

        {/* Mobile Horizontal Pill Selector (< lg): zero wasted scroll! */}
        <div className="flex lg:hidden gap-2 overflow-x-auto no-scrollbar pb-1">
          {journey.map((scene, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={scene.id}
                onClick={() => setActiveIdx(idx)}
                className={`cursor-pointer shrink-0 rounded-xl px-3.5 py-2.5 text-left border transition-all ${
                  isSelected
                    ? 'bg-white/[0.12] border-white/40 text-[#f5f5f7]'
                    : 'bg-white/[0.03] border-white/10 text-[#a1a1a6]'
                }`}
              >
                <div className="font-mono-tech text-[10px] text-[#adadb6] whitespace-nowrap">
                  {scene.sceneNumber}
                </div>
                <div className="text-xs font-semibold text-[#f5f5f7] whitespace-nowrap mt-0.5">
                  {scene.title.split('—')[0].trim()}
                </div>
              </button>
            );
          })}
        </div>

        {/* Desktop Sidebar + Active Scene Glass Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop 5-Scene Vertical Selector */}
          <div className="hidden lg:block lg:col-span-5 space-y-2.5">
            {journey.map((scene, idx) => {
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={scene.id}
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full text-left cursor-pointer rounded-xl p-4 transition-all border backdrop-blur-md ${
                    isSelected
                      ? 'cinema-card border-white/35 translate-x-1'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#a1a1a6] whitespace-nowrap">
                      {scene.sceneNumber} • {scene.era.split('•')[0].trim()}
                    </span>
                    <span
                      className={`font-mono-tech text-[10px] px-2 py-0.5 rounded-full border whitespace-nowrap ${
                        scene.status === 'ACTIVE MISSION'
                          ? 'border-white/30 bg-white/10 text-[#f5f5f7]'
                          : 'border-white/15 bg-white/[0.04] text-[#b8b8be]'
                      }`}
                    >
                      {scene.status}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#f5f5f7]">{scene.title}</h3>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isSelected ? 'text-[#f5f5f7] translate-x-0.5' : 'text-[#6e6e73]'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#8e8e93] line-clamp-1">{scene.institution}</p>
                </button>
              );
            })}
          </div>

          {/* Active Scene Frosted Glass Panel */}
          <div className="lg:col-span-7 cinema-card rounded-2xl p-5 sm:p-8 relative overflow-hidden">
            <div className="sprocket-strip absolute top-0 left-0 right-0 opacity-60" />
            <div className="sprocket-strip absolute bottom-0 left-0 right-0 opacity-60" />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center text-[#f5f5f7]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono-tech text-[11px] text-[#d1d1d6] truncate">{current.era}</div>
                  <div className="mt-0.5 text-xs text-[#adadb6] truncate">{current.institution}</div>
                </div>
              </div>
              <span className="font-mono-tech text-[11px] px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/12 text-[#d1d1d6] whitespace-nowrap">
                {current.sceneNumber} / {String(journey.length).padStart(2, '0')}
              </span>
            </div>

            <h3 className="mt-5 font-display text-xl sm:text-3xl font-bold text-[#f5f5f7]">
              {current.title}
            </h3>
            <p className="mt-1.5 text-xs sm:text-base font-medium text-[#d1d1d6]">
              {current.subtitle}
            </p>
            <p className="mt-3 text-xs sm:text-base text-[#b4b4ba] leading-relaxed">
              {current.summary}
            </p>

            <div className="mt-5 space-y-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#adadb6]">
                KEY MILESTONES
              </div>
              {current.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl bg-white/[0.035] border border-white/10 px-3 py-2 text-xs sm:text-sm text-[#e5e5ea]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#d4b475] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-1.5">
                {current.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-tech text-[10px] sm:text-[11px] px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/12 text-[#d1d1d6]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setActiveIdx((prev) => (prev - 1 + journey.length) % journey.length)}
                  className="cursor-pointer active:scale-[0.97] rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-mono-tech text-[#d1d1d6] hover:bg-white/10"
                >
                  ← Prev
                </button>
                <button
                  onClick={() => setActiveIdx((prev) => (prev + 1) % journey.length)}
                  className="cursor-pointer active:scale-[0.97] rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-mono-tech font-semibold text-[#08080b] hover:bg-white"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
