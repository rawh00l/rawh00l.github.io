import { Film, Volume2, VolumeX, Maximize2, Minimize2, RotateCcw, Pause } from 'lucide-react';

interface TopMarqueeProps {
  currentAct: number;
  scrollPercent: number;
  audioOn: boolean;
  cinemaScope: boolean;
  autoTourActive: boolean;
  onToggleAutoTour: () => void;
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
  autoTourActive,
  onToggleAutoTour,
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
    <header className="fixed top-0 left-0 right-0 z-40 px-2.5 sm:px-6 pt-2 sm:pt-2.5">
      <div className="mx-auto max-w-7xl rounded-xl border border-white/12 bg-[#0d0d11]/88 backdrop-blur-xl px-3 sm:px-4 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
        <div className="flex items-center justify-between gap-2">
          {/* Brand + Film Icon Auto-Scroll Guided Tour Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={onToggleAutoTour}
              className={`flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border transition-all cursor-pointer ${
                autoTourActive
                  ? 'bg-[#f5f5f7] border-white text-[#08080b] shadow-[0_0_16px_rgba(255,255,255,0.45)]'
                  : 'bg-white/[0.06] border-white/15 text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b]'
              }`}
              title={autoTourActive ? 'Pause Slow Auto-Tour' : 'Play Slow Auto-Tour Through Full Site'}
              aria-label={autoTourActive ? 'Pause Auto-Tour' : 'Start Slow Auto-Tour'}
            >
              {autoTourActive ? <Pause className="h-4 w-4" /> : <Film className="h-4 w-4" />}
            </button>

            <button
              onClick={() => onJumpToSection('act-1')}
              className="text-left cursor-pointer"
              title="Back to Top"
            >
              <div className="font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-[#f5f5f7] whitespace-nowrap">
                RAHUL <span className="text-[#a1a1a6] font-semibold">PATEL</span>
              </div>
              <div className="font-mono-tech text-[10px] text-[#adadb6] tracking-wider whitespace-nowrap">
                {autoTourActive
                  ? 'AUTO-TOUR PLAYING'
                  : `00:${mins}:${secs}:${frames} • ${scrollPercent < 0.08 ? '2D' : '3D'}`}
              </div>
            </button>
          </div>

          {/* Desktop Act Navigation */}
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
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-mono-tech text-[#e5e5ea] hover:bg-white/10 transition-colors whitespace-nowrap"
              title="Replay 2D to 3D Liftoff"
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
              className={`inline-flex cursor-pointer items-center justify-center rounded-lg border p-2 sm:p-1.5 transition-colors ${
                audioOn
                  ? 'border-white/40 bg-white/15 text-[#f5f5f7]'
                  : 'border-white/12 bg-white/[0.04] text-[#a1a1a6] hover:text-[#f5f5f7]'
              }`}
              title={audioOn ? 'Mute Ambient Sound' : 'Enable Ambient Sound'}
              aria-label={audioOn ? 'Mute Sound' : 'Enable Sound'}
            >
              {audioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
