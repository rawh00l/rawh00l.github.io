import type { DIRECT_LINKS, PROFILE } from '../data/portfolioData';
import { ExternalLink, Mail, Film, ArrowUp, Globe, BookOpen, Rocket, Sliders } from 'lucide-react';
import { GitHubIcon, LinkedInIcon, InstagramIcon } from './BrandIcons';

interface ActCreditsPortalProps {
  profile: typeof PROFILE;
  links: typeof DIRECT_LINKS;
  onBackToTop: () => void;
  onOpenAdmin: () => void;
}

function getLinkIcon(id: string) {
  switch (id) {
    case 'web-studio':
      return <Globe className="h-5 w-5" />;
    case 'github':
      return <GitHubIcon className="h-5 w-5" />;
    case 'linkedin':
      return <LinkedInIcon className="h-5 w-5" />;
    case 'instagram-personal':
    case 'instagram-photo':
      return <InstagramIcon className="h-5 w-5" />;
    case 'photography':
      return <BookOpen className="h-5 w-5" />;
    case 'email':
      return <Mail className="h-5 w-5" />;
    default:
      return <Rocket className="h-5 w-5" />;
  }
}

export function ActCreditsPortal({ profile, links, onBackToTop, onOpenAdmin }: ActCreditsPortalProps) {
  return (
    <section id="act-5" className="relative min-h-screen py-28 pb-36 px-4 sm:px-8 flex items-center scroll-mt-20">
      <div className="mx-auto max-w-7xl w-full space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3 rounded-2xl bg-white/[0.03] backdrop-blur-md px-6 py-5 border border-white/10">
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#a1a1a6] uppercase">
            <Film className="h-4 w-4 text-[#d4b475]" />
            <span>ACT VI // CONNECT &amp; ALL-ACCESS PORTAL</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#f5f5f7]">
            ONE PLACE. <span className="text-[#a1a1a6]">EVERY LINK.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#a1a1a6]">
            Jump directly to any of Rahul Patel&apos;s live web studios, deployed platforms, GitHub codebases, LinkedIn, Instagram handles, or photography journal.
          </p>
        </div>

        {/* All Direct Links Directory — compact icon tiles on mobile (<sm), full cards on sm+ */}
        <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target={link.url.startsWith('mailto:') ? undefined : '_blank'}
              rel="noreferrer"
              title={`${link.label} — ${link.sublabel}`}
              aria-label={`${link.label} — ${link.sublabel}`}
              className="cinema-card rounded-2xl p-3.5 sm:p-5 flex flex-col sm:flex-row items-center sm:items-center justify-center sm:justify-between gap-2 sm:gap-4 transition-all hover:-translate-y-0.5 hover:border-white/30"
            >
              {/* Mobile icon-only presentation */}
              <span className="sm:hidden text-[#f5f5f7]" aria-hidden="true">
                {getLinkIcon(link.id)}
              </span>

              {/* Desktop / Tablet full label + sublabel */}
              <div className="hidden sm:block min-w-0">
                <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#8e8e93]">
                  {link.category}
                </div>
                <div className="mt-1 font-display text-base font-bold text-[#f5f5f7] truncate">
                  {link.label}
                </div>
                <div className="mt-0.5 text-xs text-[#a1a1a6] truncate">{link.sublabel}</div>
              </div>
              <ExternalLink className="hidden sm:block h-4 w-4 shrink-0 text-[#8e8e93]" />
            </a>
          ))}
        </div>

        {/* Clean Summary & College Details */}
        <div className="cinema-card rounded-2xl p-6 sm:p-8 text-center space-y-5 relative overflow-hidden">
          <div className="sprocket-strip absolute top-0 left-0 right-0 opacity-60" />
          <div className="font-mono-tech text-xs tracking-[0.22em] text-[#d1d1d6] uppercase pt-2">
            DESIGNED &amp; ENGINEERED BY {profile.name.toUpperCase()} ({profile.handle})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#b4b4ba] font-mono-tech">
            <div className="min-w-0 break-words">
              <div className="text-[#f5f5f7] font-semibold mb-1">COLLEGE</div>
              <div>CMP Degree College, University of Allahabad</div>
              <div>BCA (Data Science) • {profile.rollId}</div>
            </div>
            <div className="min-w-0 break-words">
              <div className="text-[#f5f5f7] font-semibold mb-1">CURRENT OBJECTIVE</div>
              <div>NIMCET Preparation (NIT MCA)</div>
              <div>Open to Data Science &amp; Systems Collaborations</div>
            </div>
            <div className="min-w-0 break-all">
              <div className="text-[#f5f5f7] font-semibold mb-1">CONTACT CHANNELS</div>
              <div>{profile.emailPrimary}</div>
              <div>{profile.emailAcademic}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={`mailto:${profile.emailPrimary}`}
              aria-label="Email Rahul Patel"
              title="Email Rahul Patel"
              className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] p-3 sm:px-5 sm:py-2.5 text-xs font-semibold text-[#08080b] hover:bg-white"
            >
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline">Email {profile.name}</span>
            </a>
            <button
              onClick={onBackToTop}
              aria-label="Back to Top"
              title="Back to Top"
              className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] p-3 sm:px-4 sm:py-2.5 text-xs font-mono-tech text-[#f5f5f7] hover:bg-white/10"
            >
              <ArrowUp className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Top</span>
            </button>
          </div>
        </div>

        {/* Dedicated Bottom Footer Bar — icons on mobile (<sm), icon + label pills on sm+ */}
        <footer className="cinema-card rounded-2xl px-5 sm:px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="text-center lg:text-left">
            <div className="font-display text-sm font-bold tracking-[0.12em] text-[#f5f5f7]">
              {profile.name.toUpperCase()} <span className="text-[#a1a1a6] font-normal">({profile.handle})</span>
            </div>
            <div className="font-mono-tech text-[11px] text-[#8e8e93]">
              Web Studio, Profiles &amp; Photography • Prayagraj, India
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="https://rahool.me"
              target="_blank"
              rel="noreferrer"
              aria-label="rahool.me"
              title="rahool.me"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.05] p-2.5 sm:px-3.5 sm:py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <Globe className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">rahool.me</span>
            </a>

            <a
              href="https://github.com/rawh00l"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub (@rawh00l)"
              title="GitHub (@rawh00l)"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.05] p-2.5 sm:px-3.5 sm:py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <GitHubIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <a
              href="https://www.linkedin.com/in/rahul-p-b164762a2"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.05] p-2.5 sm:px-3.5 sm:py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <LinkedInIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">LinkedIn</span>
            </a>

            <a
              href="https://www.instagram.com/rawh00l/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram @rawh00l"
              title="Instagram @rawh00l"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.05] p-2.5 sm:px-3.5 sm:py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <InstagramIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">@rawh00l</span>
            </a>

            <a
              href="https://www.instagram.com/sou.lphotography"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram @sou.lphotography"
              title="Instagram @sou.lphotography"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.05] p-2.5 sm:px-3.5 sm:py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <InstagramIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">@sou.lphotography</span>
            </a>

            <a
              href="https://soulphotography12.blogspot.com/?m=1"
              target="_blank"
              rel="noreferrer"
              aria-label="Blogspot (Soul Photography)"
              title="Blogspot (Soul Photography)"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.05] p-2.5 sm:px-3.5 sm:py-2 text-xs font-mono-tech text-[#f5f5f7] hover:bg-[#f5f5f7] hover:text-[#08080b] transition-colors"
            >
              <BookOpen className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Blogspot</span>
            </a>
            <button
              onClick={onOpenAdmin}
              aria-label="Scene Admin Studio"
              title="Open Scene & Theme Admin (Ctrl+Shift+A)"
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] p-2.5 sm:px-3 sm:py-2 text-xs font-mono-tech text-[#8e8e93] hover:text-[#f5f5f7] hover:border-white/30 transition-colors"
            >
              <Sliders className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
