import { Home, Compass, FolderKanban, Package, Cpu, Link2 } from 'lucide-react';

interface BottomScrubberProps {
  currentAct: number;
  scrollPercent: number;
  onJumpToSection: (id: string) => void;
}

const CHAPTERS = [
  { id: 'act-1', label: '01 Overview', short: 'Home', Icon: Home },
  { id: 'act-2', label: '02 Journey', short: 'Story', Icon: Compass },
  { id: 'act-3', label: '03 Projects', short: 'Work', Icon: FolderKanban },
  { id: 'act-apps', label: '04 Apps', short: 'Apps', Icon: Package },
  { id: 'act-4', label: '05 Stack', short: 'Stack', Icon: Cpu },
  { id: 'act-5', label: '06 Connect', short: 'Links', Icon: Link2 },
];

export function BottomScrubber({ currentAct, scrollPercent, onJumpToSection }: BottomScrubberProps) {
  return (
    <div className="fixed bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1rem)] sm:w-[calc(100%-1.5rem)] max-w-2xl">
      <div className="rounded-2xl sm:rounded-xl border border-white/14 bg-[#0d0d11]/92 backdrop-blur-xl px-2 sm:px-4 py-1.5 sm:py-2 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
        {/* Mobile App Navigation Dock (< sm): 44px touch targets with icon + crisp 1-word label */}
        <div className="grid grid-cols-6 gap-1 sm:hidden">
          {CHAPTERS.map((chap, idx) => {
            const active = currentAct === idx;
            const Icon = chap.Icon;
            return (
              <button
                key={chap.id}
                onClick={() => onJumpToSection(chap.id)}
                className={`cursor-pointer flex flex-col items-center justify-center rounded-xl py-1.5 min-h-[44px] transition-colors ${
                  active ? 'bg-white/12 text-[#f5f5f7]' : 'text-[#adadb6] hover:text-[#e5e5ea]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-0.5 text-[10px] font-medium leading-none">{chap.short}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop / Tablet Scrubber Labels (sm+) */}
        <div className="hidden sm:flex items-center justify-between gap-2 mb-1.5">
          {CHAPTERS.map((chap, idx) => (
            <button
              key={chap.id}
              onClick={() => onJumpToSection(chap.id)}
              className={`cursor-pointer font-mono-tech text-[11px] transition-colors truncate ${
                currentAct === idx ? 'text-[#f5f5f7] font-semibold' : 'text-[#adadb6] hover:text-[#e5e5ea]'
              }`}
            >
              {chap.label}
            </button>
          ))}
        </div>

        <div className="relative h-1 w-full rounded-full bg-white/10 overflow-hidden mt-1 sm:mt-0">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8e8e93] via-[#f5f5f7] to-[#d4b475] transition-[width] duration-75"
            style={{ width: `${Math.max(4, Math.min(100, scrollPercent * 100))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
