interface BottomScrubberProps {
  currentAct: number;
  scrollPercent: number;
  onJumpToSection: (id: string) => void;
}

const CHAPTERS = [
  { id: 'act-1', label: '01 Overview' },
  { id: 'act-2', label: '02 Journey' },
  { id: 'act-3', label: '03 Projects' },
  { id: 'act-apps', label: '04 Apps' },
  { id: 'act-4', label: '05 Stack' },
  { id: 'act-5', label: '06 Connect' },
];

export function BottomScrubber({ currentAct, scrollPercent, onJumpToSection }: BottomScrubberProps) {
  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-2xl">
      <div className="rounded-xl border border-white/12 bg-[#0d0d11]/85 backdrop-blur-xl px-4 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {CHAPTERS.map((chap, idx) => (
            <button
              key={chap.id}
              onClick={() => onJumpToSection(chap.id)}
              className={`cursor-pointer font-mono-tech text-[10px] sm:text-[11px] transition-colors truncate ${
                currentAct === idx ? 'text-[#f5f5f7] font-semibold' : 'text-[#7d7d85] hover:text-[#d1d1d6]'
              }`}
            >
              {chap.label}
            </button>
          ))}
        </div>
        <div className="relative h-1 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8e8e93] via-[#f5f5f7] to-[#d4b475] transition-[width] duration-75"
            style={{ width: `${Math.max(4, Math.min(100, scrollPercent * 100))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
