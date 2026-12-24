import { ArrowDown, Plane, Sparkles, Terminal, Award, FileDown, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import type { PROFILE as DefaultProfile } from '../data/portfolioData';

interface ActTitleCardProps {
  profile: typeof DefaultProfile;
  projectCount: number;
  onStartScreening: () => void;
  onReplayLiftoff: () => void;
  scrollPercent: number;
  customAnnouncement?: string;
}

export function ActTitleCard({
  profile,
  projectCount,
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
      className="relative min-h-[auto] lg:min-h-screen flex items-center pt-20 sm:pt-28 pb-16 sm:pb-24 px-4 sm:px-8 blueprint-grid border-b border-white/10 scroll-mt-20"
    >
      {/* Subtle 2D Technical Drawing Corner Markers (desktop/tablet) */}
      <div className="hidden sm:block pointer-events-none absolute top-20 bottom-6 left-10 right-10 border border-white/10 rounded-2xl">
        <span className="absolute -top-2.5 left-6 bg-[#08080b] px-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#adadb6]">
          SHEET 01 // 2D OVERVIEW
        </span>
        <span className="absolute -bottom-2.5 right-6 bg-[#08080b] px-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#adadb6]">
          SCALE 1:1 • SCROLL TO TRANSITION INTO 3D
        </span>
      </div>

      <div className="relative z-20 mx-auto max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Recruiter Hero & Biodata */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          {/* Announcement Badge + Availability Line */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.06em] text-[#e5e5ea]">
                {customAnnouncement?.trim() || profile.availability}
              </span>
            </div>
          </div>

          {/* Photo + Identity + Prayagraj, India (NO college ID clutter in Hero) */}
          <div className="flex items-center gap-3.5 sm:gap-4">
            <img
              src={profile.avatarUrl}
              alt={`${profile.name} portrait`}
              width={64}
              height={64}
              loading="eager"
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover border border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.45)] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] sm:text-xs tracking-[0.14em] text-[#c7c7cc] uppercase">
                <span>@{profile.handle}</span>
                <span className="inline-flex items-center gap-1 text-[#d4b475]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{profile.location}</span>
                </span>
              </div>
              <h1 className="mt-0.5 font-display text-3xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-[#f5f5f7] leading-[1.03] uppercase">
                {firstName}{' '}
                <span className="bg-gradient-to-r from-[#f5f5f7] via-[#d1d1d6] to-[#adadb6] bg-clip-text text-transparent">
                  {restName}
                </span>
              </h1>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-display text-base sm:text-2xl text-[#e5e5ea] font-semibold leading-snug">
              {profile.headline}
            </p>
            <p className="max-w-2xl text-xs sm:text-base text-[#c7c7cc] leading-relaxed">
              {profile.subheadline}
            </p>
          </div>

          {/* Recruiter Primary CTAs: Biggest Résumé Download CTA + Email, GitHub, LinkedIn */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={profile.resumeUrl}
              download="Rahul-Patel-Resume.pdf"
              className="w-full sm:w-auto active:scale-[0.98] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#f5f5f7] px-6 py-3.5 text-sm font-bold text-[#08080b] shadow-[0_10px_32px_rgba(255,255,255,0.2)] hover:bg-white transition-all"
            >
              <FileDown className="h-4.5 w-4.5 shrink-0" />
              <span>Download Résumé (PDF)</span>
            </a>

            <a
              href={`mailto:${profile.emailPrimary}`}
              className="flex-1 sm:flex-none active:scale-[0.98] inline-flex items-center justify-center gap-2 rounded-full border border-white/22 bg-white/[0.06] px-4 py-3 text-xs sm:text-sm font-medium text-[#f5f5f7] hover:bg-white/12 transition-all"
            >
              <Mail className="h-4 w-4 text-[#d4b475]" />
              <span>Email</span>
            </a>

            <a
              href="https://github.com/rawh00l"
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-none active:scale-[0.98] inline-flex items-center justify-center gap-2 rounded-full border border-white/22 bg-white/[0.06] px-4 py-3 text-xs sm:text-sm font-medium text-[#f5f5f7] hover:bg-white/12 transition-all"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </a>

            <a
              href="https://www.linkedin.com/in/rahul-p-b164762a2"
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-none active:scale-[0.98] inline-flex items-center justify-center gap-2 rounded-full border border-white/22 bg-white/[0.06] px-4 py-3 text-xs sm:text-sm font-medium text-[#f5f5f7] hover:bg-white/12 transition-all"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>
          </div>

          {/* Secondary Story / 3D Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[#c7c7cc]">
            <button
              onClick={onStartScreening}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 hover:bg-white/[0.08] transition-colors"
            >
              <span>Explore Timeline</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onReplayLiftoff}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 hover:bg-white/[0.08] transition-colors"
            >
              <Plane className="h-3.5 w-3.5 text-[#d4b475]" />
              <span>Play 2D → 3D Sequence</span>
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 pl-1 text-[#adadb6]">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Updated 2026</span>
            </span>
          </div>

          {/* Compact Biodata Summary Cards (counts driven cleanly from projectCount) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
            <div className="cinema-card-cyan rounded-xl p-3 sm:p-4">
              <div className="font-mono-tech text-[10px] text-[#adadb6] tracking-wider uppercase">Education</div>
              <div className="mt-1 text-xs sm:text-sm font-semibold text-[#f5f5f7]">{profile.educationCardTitle}</div>
              <div className="text-[11px] sm:text-xs text-[#c7c7cc]">{profile.educationCardSub}</div>
            </div>
            <div className="cinema-card-cyan rounded-xl p-3 sm:p-4">
              <div className="font-mono-tech text-[10px] text-[#adadb6] tracking-wider uppercase">Focus</div>
              <div className="mt-1 text-xs sm:text-sm font-semibold text-[#f5f5f7]">{profile.missionCardTitle}</div>
              <div className="text-[11px] sm:text-xs text-[#c7c7cc]">{profile.missionCardSub}</div>
            </div>
            <div className="col-span-2 sm:col-span-1 cinema-card-cyan rounded-xl p-3 sm:p-4">
              <div className="font-mono-tech text-[10px] text-[#adadb6] tracking-wider uppercase">Milestones</div>
              <div className="mt-1 text-xs sm:text-sm font-semibold text-[#f5f5f7]">{profile.milestonesCardTitle}</div>
              <div className="text-[11px] sm:text-xs text-[#c7c7cc]">rahool.me • {projectCount} Builds</div>
            </div>
          </div>
        </div>

        {/* Right: Crisp 2D Squadron Frame */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
          <div
            className={`w-full max-w-md rounded-2xl border p-4 sm:p-5 transition-all duration-700 ${
              is2DState
                ? 'border-white/18 bg-[#101116]/35 shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                : 'border-white/10 bg-[#0d0e13]/25 opacity-60 scale-95'
            }`}
          >
            <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#c7c7cc] mb-3">
              <span>FIG 01 // 2D STAGE</span>
              <span>{is2DState ? '2D SHEET' : '3D IN FLIGHT'}</span>
            </div>

            <div
              data-fig-viewport="true"
              className="relative h-48 sm:h-72 rounded-xl border border-dashed border-white/18 bg-transparent flex items-end justify-between p-2.5 sm:p-3 overflow-hidden"
            >
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-0 right-0 h-px bg-white/[0.06]" />
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/[0.06]" />
                <div className="absolute top-2.5 left-2.5 text-[9px] sm:text-[10px] font-mono-tech text-[#adadb6]">
                  ELEV +00.00m • FLAT PROJECTION
                </div>
              </div>
              <div className="relative z-10 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono-tech text-[#e5e5ea] bg-[#08080b]/85 px-2.5 py-1 rounded-md border border-white/15">
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#d4b475] shrink-0" />
                <span>Scroll to launch into 3D</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono-tech">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#e5e5ea] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] text-[#adadb6]">PROJECTS</div>
                  <div className="text-[#f5f5f7] font-semibold text-[11px] sm:text-xs truncate">
                    {projectCount} Shipped Builds
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex items-center gap-2">
                <Award className="h-4 w-4 text-[#d4b475] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] text-[#adadb6]">PASSION</div>
                  <div className="text-[#f5f5f7] font-semibold text-[11px] sm:text-xs truncate">{profile.passionLabel}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
