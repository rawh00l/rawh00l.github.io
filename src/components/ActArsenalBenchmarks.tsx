import { useState } from 'react';
import { PORTFOLIO_BENCHMARKS } from '../data/portfolioData';
import type { ArsenalGroup } from '../data/siteConfig';
import { Cpu, Sparkles, ExternalLink, Layers } from 'lucide-react';

interface ActArsenalBenchmarksProps {
  arsenal: ArsenalGroup[];
}

export function ActArsenalBenchmarks({ arsenal }: ActArsenalBenchmarksProps) {
  const [tab, setTab] = useState<'arsenal' | 'colophon'>('arsenal');

  return (
    <section id="act-4" className="relative py-16 sm:py-28 pb-24 sm:pb-28 px-4 sm:px-8 flex items-center scroll-mt-20">
      <div className="mx-auto max-w-7xl w-full space-y-6 sm:space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] sm:text-xs tracking-[0.2em] text-[#adadb6] uppercase mb-1.5">
              <Cpu className="h-4 w-4 text-[#d4b475]" />
              <span>ACT V // TECHNICAL STACK &amp; COLOPHON</span>
            </div>
            <h2 className="font-display text-2xl sm:text-5xl font-bold text-[#f5f5f7]">
              TECHNICAL <span className="text-[#c7c7cc]">ARSENAL</span>
            </h2>
          </div>

          <div className="inline-flex self-start md:self-auto rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md p-1">
            <button
              onClick={() => setTab('arsenal')}
              className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 sm:px-4 py-2 text-xs font-mono-tech transition-colors ${
                tab === 'arsenal'
                  ? 'bg-[#f5f5f7] text-[#08080b] font-semibold'
                  : 'text-[#c7c7cc] hover:text-[#f5f5f7]'
              }`}
            >
              Tech Stack
            </button>
            <button
              onClick={() => setTab('colophon')}
              className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 sm:px-4 py-2 text-xs font-mono-tech transition-colors ${
                tab === 'colophon'
                  ? 'bg-[#f5f5f7] text-[#08080b] font-semibold'
                  : 'text-[#c7c7cc] hover:text-[#f5f5f7]'
              }`}
            >
              Design Colophon
            </button>
          </div>
        </div>

        {tab === 'arsenal' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {arsenal.map((category, idx) => (
              <div key={category.group} className="cinema-card rounded-2xl p-4 sm:p-6 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-[#d4b475]" />
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#f5f5f7]">{category.group}</h3>
                  </div>
                  <span className="font-mono-tech text-[10px] text-[#adadb6]">0{idx + 1}</span>
                </div>

                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {category.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] sm:text-xs font-mono-tech text-[#e5e5ea] hover:border-white/30 transition-colors"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="cinema-card rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#e5e5ea]">
              <Sparkles className="h-4 w-4 text-[#d4b475] shrink-0" />
              <span>
                DESIGN INSPIRATION &amp; COLOPHON — Interactive 3D typography, camera physics &amp; shader references behind this site
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PORTFOLIO_BENCHMARKS.map((site) => (
                <div key={site.name} className="rounded-xl border border-white/12 bg-white/[0.03] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#f5f5f7] hover:underline"
                    >
                      <span>{site.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#adadb6]" />
                    </a>
                    <span className="font-mono-tech text-[10px] text-[#adadb6] truncate">{site.coreStack}</span>
                  </div>
                  <p className="text-xs text-[#c7c7cc] leading-relaxed">{site.lessonAdopted}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
