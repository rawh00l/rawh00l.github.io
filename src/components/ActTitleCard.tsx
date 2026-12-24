import { ArrowDown, Plane, Sparkles, Terminal, Award } from 'lucide-react';
import type { PROFILE as DefaultProfile } from '../data/portfolioData';

interface ActTitleCardProps {
  profile: typeof DefaultProfile;
  onStartScreening: () => void;
  onReplayLiftoff: () => void;
  scrollPercent: number;
  customAnnouncement?: string;
}

export function ActTitleCard({
  profile,
  onStartScreening,
  onReplayLiftoff,
  scrollPercent,
  customAnnouncement,
}: ActTitleCardProps) {
  const is2DState = scrollPercent < 0.08;
  const nameParts = profile.name.trim().split(/\s+/);
  const firstName = nameParts[0] || 'RAHUL';
  const restName = nameParts.slice(1).join(' ') || 'PATEL';

  return (
    <section
      id="act-1"
      className="relative min-h-screen flex items-center pt-28 pb-20 px-4 sm:px-8 blueprint-grid border-b border-white/10 scroll-mt-20"
    >
      {/* Subtle 2D Technical Drawing Corner Markers */}
      <div className="pointer-events-none absolute top-20 bottom-6 left-4 right-4 sm:left-10 sm:right-10 border border-white/10 rounded-2xl">
        <span className="absolute -top-2.5 left-6 bg-[#08080b] px-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#8e8e93]">
          SHEET 01 // 2D OVERVIEW
        </span>
        <span className="absolute -bottom-2.5 right-6 bg-[#08080b] px-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#8e8e93]">
          SCALE 1:1 • SCROLL TO TRANSITION INTO 3D
        </span>
      </div>

      <div className="relative z-20 mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Clean Apple-Inspired Hero & Biodata */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e5e5ea]" />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#d1d1d6]">
              {customAnnouncement?.trim() || 'PERSONAL BIODATA & INTERACTIVE PORTFOLIO'}
            </span>
          </div>

          <div className="space-y-3">
            <p className="font-mono-tech text-xs sm:text-sm tracking-[0.22em] text-[#a1a1a6] uppercase">
              {profile.handle} • ID {profile.rollId}
            </p>
            <h1 className="font-display text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-[#f5f5f7] leading-[1.04] uppercase">
              {firstName}{' '}
              <span className="bg-gradient-to-r from-[#f5f5f7] via-[#d1d1d6] to-[#8e8e93] bg-clip-text text-transparent">
                {restName}
              </span>
            </h1>
            <p className="font-display text-lg sm:text-2xl text-[#d1d1d6] font-semibold">
              {profile.headline}
            </p>
          </div>

          <p className="max-w-2xl text-sm sm:text-base text-[#a1a1a6] leading-relaxed">
            {profile.subheadline}
          </p>

          {/* Subtle Titanium Biodata Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="cinema-card-cyan rounded-xl p-4 transition-transform hover:-translate-y-0.5">
              <div className="font-mono-tech text-[10px] text-[#8e8e93] tracking-wider uppercase">Education (2026)</div>
              <div className="mt-1 text-sm font-semibold text-[#f5f5f7]">{profile.educationCardTitle}</div>
              <div className="text-xs text-[#a1a1a6]">{profile.educationCardSub}</div>
            </div>
            <div className="cinema-card-cyan rounded-xl p-4 transition-transform hover:-translate-y-0.5">
              <div className="font-mono-tech text-[10px] text-[#8e8e93] tracking-wider uppercase">Current Focus</div>
              <div className="mt-1 text-sm font-semibold text-[#f5f5f7]">{profile.missionCardTitle}</div>
              <div className="text-xs text-[#a1a1a6]">{profile.missionCardSub}</div>
            </div>
            <div className="cinema-card-cyan rounded-xl p-4 transition-transform hover:-translate-y-0.5">
              <div className="font-mono-tech text-[10px] text-[#8e8e93] tracking-wider uppercase">Milestones</div>
              <div className="mt-1 text-sm font-semibold text-[#f5f5f7]">{profile.milestonesCardTitle}</div>
              <div className="text-xs text-[#a1a1a6]">{profile.milestonesCardSub}</div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onStartScreening}
              className="cursor-pointer active:scale-[0.98] inline-flex items-center gap-2.5 rounded-full bg-[#f5f5f7] px-6 py-3 text-sm font-semibold text-[#08080b] shadow-[0_8px_28px_rgba(255,255,255,0.14)] hover:bg-white transition-all"
            >
              <span>Explore My Story</span>
              <ArrowDown className="h-4 w-4" />
            </button>

            <button
              onClick={onReplayLiftoff}
              className="cursor-pointer active:scale-[0.98] inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-5 py-3 text-sm font-medium text-[#e5e5ea] hover:bg-white/10 transition-all"
            >
              <Plane className="h-4 w-4" />
              <span>Launch 2D → 3D Squadron</span>
            </button>
          </div>
        </div>

        {/* Right: Crisp 2D Squadron Frame (no backdrop-blur so 3D canvas renders razor-sharp!) */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center min-h-[340px] sm:min-h-[420px]">
          <div
            className={`w-full max-w-md rounded-2xl border p-5 transition-all duration-700 ${
              is2DState
                ? 'border-white/18 bg-[#101116]/35 shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                : 'border-white/10 bg-[#0d0e13]/25 opacity-60 scale-95'
            }`}
          >
            <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#a1a1a6] mb-4">
              <span>FIG 01 // 2D AIRCRAFT FORMATION</span>
              <span>{is2DState ? 'STATE: 2D SHEET' : 'STATE: 3D IN FLIGHT'}</span>
            </div>

            <div
              data-fig-viewport="true"
              className="relative h-64 sm:h-72 rounded-xl border border-dashed border-white/15 bg-transparent flex items-end justify-between p-3 overflow-hidden"
            >
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-0 right-0 h-px bg-white/[0.06]" />
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/[0.06]" />
                <div className="absolute top-3 left-3 text-[10px] font-mono-tech text-[#8e8e93]">
                  ELEV +00.00m • FLAT PROJECTION
                </div>
              </div>
              <div className="relative z-10 flex items-center gap-2 text-[11px] font-mono-tech text-[#d1d1d6] bg-[#08080b]/80 px-2.5 py-1 rounded-md border border-white/12">
                <Sparkles className="h-3.5 w-3.5 text-[#d4b475]" />
                <span>Scroll down: 2D planes lift off into 3D</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs font-mono-tech">
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center gap-2.5">
                <Terminal className="h-4 w-4 text-[#d1d1d6]" />
                <div>
                  <div className="text-[10px] text-[#8e8e93]">REPOSITORIES</div>
                  <div className="text-[#f5f5f7] font-semibold">11+ Shipped</div>
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center gap-2.5">
                <Award className="h-4 w-4 text-[#d4b475]" />
                <div>
                  <div className="text-[10px] text-[#8e8e93]">PASSION</div>
                  <div className="text-[#f5f5f7] font-semibold">{profile.passionLabel}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
