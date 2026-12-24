import { Film, Volume2, VolumeX, Maximize2, Minimize2, RotateCcw } from 'lucide-react';

interface TopMarqueeProps {
  currentAct: number;
  scrollPercent: number;
  audioOn: boolean;
  cinemaScope: boolean;
  onToggleAudio: () => void;
  onToggleCinemaScope: () => void;
  onJumpToSection: (id: string) => void;
  onReplayLiftoff: () => void;
}

const ACTS = [
  { id: 'act-1', label: 'I. Overview' },
  { id: 'act-2', label: 'II. Journey' },
  { id: 'act-3', label: 'III. Projects' },
  { id: 'act-apps', label: 'IV. Apps' },
  { id: 'act-4', label: 'V. Stack' },
  { id: 'act-5', label: 'VI. Connect' },
];

export function TopMarquee({
  currentAct,
  scrollPercent,
  audioOn,
  cinemaScope,
  onToggleAudio,
  onToggleCinemaScope,
  onJumpToSection,
  onReplayLiftoff,
}: TopMarqueeProps) {
  const totalSeconds = Math.round(scrollPercent * 144);
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  const frames = String(Math.round((scrollPercent * 1000) % 24)).padStart(2, '0');

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-6 pt-2.5">
      <div className="mx-auto max-w-7xl rounded-xl border border-white/10 bg-[#0d0d11]/82 backdrop-blur-xl px-3 sm:px-4 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
        <div className="flex items-center justify-between gap-2">
          {/* Brand + Timecode */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onJumpToSection('act-1')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
              title="Back to Top"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] border border-white/15 text-[#f5f5f7] group-hover:bg-[#f5f5f7] group-hover:text-[#08080b] transition-colors">
                <Film className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-[#f5f5f7] whitespace-nowrap">
                  RAHUL <span className="text-[#a1a1a6] font-semibold">PATEL</span>
                </div>
                <div className="font-mono-tech text-[10px] text-[#8e8e93] tracking-wider whitespace-nowrap">
                  00:{mins}:{secs}:{frames} • {scrollPercent < 0.08 ? '2D SHEET' : '3D STAGE'}
                </div>
              </div>
            </button>
          </div>

          {/* Center Act Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-lg bg-white/[0.03] p-1 border border-white/8 shrink-0">
            {ACTS.map((act, idx) => {
              const active = currentAct === idx;
              return (
                <button
                  key={act.id}
                  onClick={() => onJumpToSection(act.id)}
                  className={`cursor-pointer px-2.5 py-1 rounded-md text-[11px] font-mono-tech whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#f5f5f7] text-[#08080b] font-semibold'
                      : 'text-[#a1a1a6] hover:text-[#f5f5f7] hover:bg-white/[0.05]'
                  }`}
                >
                  {act.label}
                </button>
              );
            })}
          </nav>

          {/* Right Theater Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={onReplayLiftoff}
              className="hidden sm:inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-mono-tech text-[#e5e5ea] hover:bg-white/10 transition-colors whitespace-nowrap"
              title="Replay 2D to 3D Aircraft Liftoff"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>2D→3D</span>
            </button>

            <button
              onClick={onToggleCinemaScope}
              className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] p-1.5 text-[#a1a1a6] hover:text-[#f5f5f7] transition-colors"
              title={cinemaScope ? 'Disable Letterbox' : 'Enable Letterbox'}
            >
              {cinemaScope ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              onClick={onToggleAudio}
              className={`inline-flex cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors ${
                audioOn
                  ? 'border-white/40 bg-white/15 text-[#f5f5f7]'
                  : 'border-white/12 bg-white/[0.04] text-[#a1a1a6] hover:text-[#f5f5f7]'
              }`}
              title={audioOn ? 'Mute Ambient Sound' : 'Enable Ambient Sound'}
            >
              {audioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
