import { useState } from 'react';
import { PORTFOLIO_BENCHMARKS } from '../data/portfolioData';
import type { ArsenalGroup } from '../data/siteConfig';
import { Cpu, Sparkles, ExternalLink, Layers } from 'lucide-react';

interface ActArsenalBenchmarksProps {
  arsenal: ArsenalGroup[];
}

export function ActArsenalBenchmarks({ arsenal }: ActArsenalBenchmarksProps) {
  const [tab, setTab] = useState<'arsenal' | 'benchmarks'>('arsenal');

  return (
    <section id="act-4" className="relative py-16 sm:py-28 px-4 sm:px-8 flex items-center scroll-mt-20">
      <div className="mx-auto max-w-7xl w-full space-y-6 sm:space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] sm:text-xs tracking-[0.2em] text-[#a1a1a6] uppercase mb-1.5">
              <Cpu className="h-4 w-4 text-[#d4b475]" />
              <span>ACT V // TECHNICAL STACK &amp; BENCHMARKS</span>
            </div>
            <h2 className="font-display text-2xl sm:text-5xl font-bold text-[#f5f5f7]">
              ARSENAL &amp; <span className="text-[#c7c7cc]">BENCHMARKS</span>
            </h2>
          </div>

          <div className="inline-flex self-start md:self-auto rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md p-1">
            <button
              onClick={() => setTab('arsenal')}
              className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 sm:px-4 py-2 text-xs font-mono-tech transition-colors ${
                tab === 'arsenal'
                  ? 'bg-[#f5f5f7] text-[#08080b] font-semibold'
                  : 'text-[#a1a1a6] hover:text-[#f5f5f7]'
              }`}
            >
              Tech Stack
            </button>
            <button
              onClick={() => setTab('benchmarks')}
              className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 sm:px-4 py-2 text-xs font-mono-tech transition-colors ${
                tab === 'benchmarks'
                  ? 'bg-[#f5f5f7] text-[#08080b] font-semibold'
                  : 'text-[#a1a1a6] hover:text-[#f5f5f7]'
              }`}
            >
              Benchmarks (5)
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
                  <span className="font-mono-tech text-[10px] text-[#8e8e93]">0{idx + 1}</span>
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
          <>
            {/* Mobile Stacked Benchmark Cards (< md): zero horizontal clipping */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {PORTFOLIO_BENCHMARKS.map((site) => (
                <div key={site.name} className="cinema-card rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#f5f5f7]"
                    >
                      <span>{site.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#a1a1a6]" />
                    </a>
                    <span className="font-mono-tech text-[10px] text-[#8e8e93]">{site.coreStack}</span>
                  </div>
                  <div className="text-xs text-[#b4b4ba]">
                    <span className="text-[#8e8e93] font-mono-tech">Signature: </span>
                    {site.visualSignature}
                  </div>
                  <div className="text-xs text-[#d1d1d6]">
                    <span className="text-[#8e8e93] font-mono-tech">2D→3D: </span>
                    {site.transitionTechnique}
                  </div>
                  <div className="text-xs text-[#f5f5f7] pt-1 border-t border-white/10">
                    <span className="text-[#d4b475] font-mono-tech">Adopted: </span>
                    {site.lessonAdopted}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Full Comparison Table (md+) */}
            <div className="hidden md:block cinema-card rounded-2xl p-6 overflow-x-auto space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-[#d1d1d6]">
                <Sparkles className="h-4 w-4 text-[#d4b475]" />
                <span>
                  LIVE INTERNET PORTFOLIO AUDIT &amp; COMPARISON — Synthesizing leading interactive 3D portfolios
                </span>
              </div>
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-white/15 font-mono-tech text-[11px] text-[#a1a1a6] uppercase">
                    <th className="py-3 pr-4">Live Portfolio</th>
                    <th className="py-3 pr-4">Visual Signature</th>
                    <th className="py-3 pr-4">2D → 3D Technique</th>
                    <th className="py-3 pr-4">Core Stack</th>
                    <th className="py-3">Adopted Here</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs text-[#c7c7cc]">
                  {PORTFOLIO_BENCHMARKS.map((site) => (
                    <tr key={site.name} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 pr-4 font-semibold text-[#f5f5f7] whitespace-nowrap">
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          {site.name}
                          <ExternalLink className="h-3 w-3 opacity-70" />
                        </a>
                      </td>
                      <td className="py-3.5 pr-4">{site.visualSignature}</td>
                      <td className="py-3.5 pr-4 text-[#e5e5ea]">{site.transitionTechnique}</td>
                      <td className="py-3.5 pr-4 font-mono-tech text-[11px] text-[#8e8e93]">{site.coreStack}</td>
                      <td className="py-3.5 text-[#d1d1d6]">{site.lessonAdopted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
