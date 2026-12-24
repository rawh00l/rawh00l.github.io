import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, RefreshCw, Package, Monitor, Smartphone, Puzzle } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';

type PlatformKind = 'windows' | 'android' | 'extension' | 'other';

interface ReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  platform: PlatformKind;
}

interface CompiledAppRelease {
  repo: string;
  title: string;
  description: string;
  tagName: string;
  publishedAt: string;
  releaseUrl: string;
  repoUrl: string;
  homepageUrl?: string;
  assets: ReleaseAsset[];
}

const IGNORED_REPOS = new Set(['rawh00l', 'rawh00l.github.io']);
const CACHE_KEY = 'rawh00l_compiled_apps_v3';

const REPO_DISPLAY_NAMES: Record<string, string> = {
  'multi-page-screen-ocr': 'MLPocr — Multi-Page Screen & PDF OCR',
  AppNetBlocker: 'AppNetBlocker (ANB)',
  AirQR: 'AirQR — Air-Gapped QR File Transfer',
};

function detectPlatform(filename: string): PlatformKind {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.apk') || lower.includes('android')) return 'android';
  if (lower.endsWith('.exe') || lower.endsWith('.msi') || lower.includes('-win')) return 'windows';
  if (lower.includes('clipper') || lower.includes('chrome') || lower.includes('extension')) return 'extension';
  return 'other';
}

const FALLBACK_RELEASES: CompiledAppRelease[] = [
  {
    repo: 'multi-page-screen-ocr',
    title: 'MLPocr — Multi-Page Screen & PDF OCR',
    description: 'Offline multi-page screen, PDF, image & handwritten notes OCR suite for Windows, Android & Browser.',
    tagName: 'v1.10.3',
    publishedAt: '2026-12-23T07:55:40Z',
    releaseUrl: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/latest',
    repoUrl: 'https://github.com/rawh00l/multi-page-screen-ocr',
    homepageUrl: 'https://rahool.me',
    assets: [
      {
        name: 'MLPocr-Setup.exe',
        browser_download_url: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/download/v1.10.3/MLPocr-Setup.exe',
        size: 627712,
        platform: 'windows',
      },
      {
        name: 'Multi-Page-Screen-OCR-win.zip',
        browser_download_url: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/download/v1.10.3/Multi-Page-Screen-OCR-win.zip',
        size: 508673,
        platform: 'windows',
      },
      {
        name: 'MultiPageScreenOCR-arm64-v8a.apk',
        browser_download_url: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/download/v1.10.3/MultiPageScreenOCR-arm64-v8a.apk',
        size: 11968405,
        platform: 'android',
      },
      {
        name: 'MultiPageScreenOCR-armeabi-v7a.apk',
        browser_download_url: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/download/v1.10.3/MultiPageScreenOCR-armeabi-v7a.apk',
        size: 10757571,
        platform: 'android',
      },
      {
        name: 'MultiPageScreenOCR-x86_64.apk',
        browser_download_url: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/download/v1.10.3/MultiPageScreenOCR-x86_64.apk',
        size: 12370128,
        platform: 'android',
      },
      {
        name: 'WebClipper-Chrome-Edge.zip',
        browser_download_url: 'https://github.com/rawh00l/multi-page-screen-ocr/releases/download/v1.10.3/WebClipper-Chrome-Edge.zip',
        size: 83859,
        platform: 'extension',
      },
    ],
  },
  {
    repo: 'AppNetBlocker',
    title: 'AppNetBlocker (ANB)',
    description: 'Ultra-minimal per-application internet firewall for Windows (Defender + PWA DNS) & Android (rootless VpnService).',
    tagName: 'v3.1.0',
    publishedAt: '2026-12-14T16:05:48Z',
    releaseUrl: 'https://github.com/rawh00l/AppNetBlocker/releases/latest',
    repoUrl: 'https://github.com/rawh00l/AppNetBlocker',
    assets: [
      {
        name: 'AppNetBlocker-Setup-v3.1.0.exe',
        browser_download_url: 'https://github.com/rawh00l/AppNetBlocker/releases/download/v3.1.0/AppNetBlocker-Setup-v3.1.0.exe',
        size: 23331840,
        platform: 'windows',
      },
      {
        name: 'AppNetBlocker-Portable-v3.1.0.exe',
        browser_download_url: 'https://github.com/rawh00l/AppNetBlocker/releases/download/v3.1.0/AppNetBlocker-Portable-v3.1.0.exe',
        size: 23287565,
        platform: 'windows',
      },
      {
        name: 'ANB-Android-ARM-v3.1.0.apk',
        browser_download_url: 'https://github.com/rawh00l/AppNetBlocker/releases/download/v3.1.0/ANB-Android-ARM-v3.1.0.apk',
        size: 11974356,
        platform: 'android',
      },
      {
        name: 'ANB-Android-Universal-v3.1.0.apk',
        browser_download_url: 'https://github.com/rawh00l/AppNetBlocker/releases/download/v3.1.0/ANB-Android-Universal-v3.1.0.apk',
        size: 12010799,
        platform: 'android',
      },
    ],
  },
];

function formatBytes(bytes: number): string {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function PlatformIcon({ kind }: { kind: PlatformKind }) {
  if (kind === 'windows') return <Monitor className="h-4 w-4 text-[#d1d1d6] shrink-0" />;
  if (kind === 'android') return <Smartphone className="h-4 w-4 text-[#d1d1d6] shrink-0" />;
  if (kind === 'extension') return <Puzzle className="h-4 w-4 text-[#d1d1d6] shrink-0" />;
  return <Package className="h-4 w-4 text-[#d1d1d6] shrink-0" />;
}

export function LatestAppsSection() {
  const [releases, setReleases] = useState<CompiledAppRelease[]>(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as { items?: CompiledAppRelease[] };
        if (Array.isArray(parsed.items) && parsed.items.length > 0) return parsed.items;
      }
    } catch {
      // ignore
    }
    return FALLBACK_RELEASES;
  });
  const [filter, setFilter] = useState<'all' | 'windows' | 'android' | 'extension'>('all');
  const [loading, setLoading] = useState(false);
  const [syncedAt, setSyncedAt] = useState<string>('');

  const fetchLatestReleases = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.github.com/users/rawh00l/repos?sort=pushed&per_page=30');
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const repos = (await res.json()) as Array<{
        name: string;
        description: string | null;
        pushed_at: string;
        html_url: string;
        homepage: string | null;
        fork: boolean;
        archived: boolean;
      }>;

      const candidates = repos.filter((r) => !IGNORED_REPOS.has(r.name) && !r.fork && !r.archived);

      const results = await Promise.all(
        candidates.map(async (r): Promise<CompiledAppRelease | null> => {
          try {
            const relRes = await fetch(`https://api.github.com/repos/rawh00l/${r.name}/releases/latest`);
            if (!relRes.ok) return null;
            const relData = (await relRes.json()) as {
              tag_name?: string;
              published_at?: string;
              html_url?: string;
              assets?: Array<{ name: string; browser_download_url: string; size: number }>;
            };
            const appAssets: ReleaseAsset[] = (relData.assets || [])
              .filter((a) => !a.name.toLowerCase().includes('sha256') && !a.name.toLowerCase().endsWith('.txt'))
              .map((a) => ({
                ...a,
                platform: detectPlatform(a.name),
              }));

            if (appAssets.length === 0) return null;

            return {
              repo: r.name,
              title: REPO_DISPLAY_NAMES[r.name] || r.name.replace(/[-_]+/g, ' '),
              description: r.description || 'Latest compiled GitHub Release.',
              tagName: relData.tag_name || 'latest',
              publishedAt: relData.published_at || r.pushed_at,
              releaseUrl: relData.html_url || `${r.html_url}/releases/latest`,
              repoUrl: r.html_url,
              homepageUrl: r.homepage || undefined,
              assets: appAssets,
            };
          } catch {
            return null;
          }
        })
      );

      const valid = results
        .filter((x): x is CompiledAppRelease => x !== null)
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

      if (valid.length > 0) {
        setReleases(valid);
        setSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ items: valid, ts: Date.now() }));
        } catch {
          // ignore
        }
      }
    } catch {
      // Keep cached/fallback releases silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLatestReleases();
  }, [fetchLatestReleases]);

  const filteredReleases = useMemo(() => {
    if (filter === 'all') return releases;
    return releases
      .map((rel) => ({
        ...rel,
        assets: rel.assets.filter((a) => a.platform === filter),
      }))
      .filter((rel) => rel.assets.length > 0);
  }, [releases, filter]);

  return (
    <section id="act-apps" className="relative py-16 sm:py-24 pb-24 sm:pb-28 px-4 sm:px-8 scroll-mt-20">
      <div className="mx-auto max-w-7xl w-full space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] sm:text-xs tracking-[0.2em] text-[#adadb6] uppercase mb-1.5">
              <Package className="h-4 w-4 text-[#d4b475]" />
              <span>ACT IV // GITHUB RELEASES FEED</span>
            </div>
            <h2 className="font-display text-2xl sm:text-5xl font-bold text-[#f5f5f7]">
              LATEST COMPILED <span className="text-[#c7c7cc]">APPS</span>
            </h2>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm text-[#c7c7cc]">
              Direct downloads for Windows installers, Android APKs, and browser extensions—automatically updated whenever a new GitHub Release is published.
            </p>
          </div>

          <button
            onClick={() => void fetchLatestReleases()}
            disabled={loading}
            className="cursor-pointer self-start lg:self-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-mono-tech text-[#e5e5ea] hover:bg-white/10 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Syncing Releases...' : syncedAt ? `Synced ${syncedAt}` : 'Sync Releases'}</span>
          </button>
        </div>

        {/* Single-row Horizontally Scrollable Filter Pills */}
        <div className="overflow-x-auto no-scrollbar pb-1">
          <div className="inline-flex gap-2">
            {(
              [
                ['all', 'All Platforms'],
                ['windows', 'Windows (.exe/.zip)'],
                ['android', 'Android (.apk)'],
                ['extension', 'Extensions'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`cursor-pointer shrink-0 rounded-full border px-4 py-2 text-xs font-mono-tech whitespace-nowrap transition-colors ${
                  filter === key
                    ? 'bg-[#f5f5f7] text-[#08080b] border-[#f5f5f7] font-semibold'
                    : 'border-white/15 bg-[#111218]/75 text-[#c7c7cc] hover:text-[#f5f5f7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Compiled App Release Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {filteredReleases.map((rel) => (
            <div
              key={rel.repo}
              className="cinema-card rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4 hover:border-white/25 transition-all"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[#f5f5f7] font-semibold">
                    {rel.tagName}
                  </span>
                  <span className="text-[#8e8e93]">Published {formatDateShort(rel.publishedAt)}</span>
                </div>

                <div>
                  <h3 className="font-display text-lg sm:text-2xl font-bold text-[#f5f5f7]">
                    {rel.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#a1a1a6] leading-relaxed">
                    {rel.description}
                  </p>
                </div>

                {/* Direct Binary Assets List — full filenames wrap cleanly so ABI/extensions are never cut off */}
                <div className="pt-2 space-y-2">
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#8e8e93]">
                    DIRECT DOWNLOADS ({rel.assets.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {rel.assets.map((asset) => (
                      <a
                        key={asset.name}
                        href={asset.browser_download_url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-white/[0.035] px-3 py-2.5 text-xs font-mono-tech text-[#e5e5ea] hover:bg-white/[0.09] hover:border-white/30 transition-all"
                      >
                        <span className="min-w-0 flex items-center gap-2">
                          <PlatformIcon kind={asset.platform} />
                          <span className="break-all leading-snug text-[11px] sm:text-xs">{asset.name}</span>
                        </span>
                        <span className="shrink-0 inline-flex items-center gap-1 text-[10px] text-[#a1a1a6] group-hover:text-white">
                          <span>{formatBytes(asset.size)}</span>
                          <Download className="h-3.5 w-3.5" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <a
                    href={rel.releaseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-mono-tech text-[#f5f5f7] hover:bg-white/10"
                  >
                    <Package className="h-3.5 w-3.5" />
                    <span>Notes</span>
                  </a>
                  <a
                    href={rel.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-mono-tech text-[#f5f5f7] hover:bg-white/10"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>Repo</span>
                  </a>
                </div>

                {rel.homepageUrl && (
                  <a
                    href={rel.homepageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-semibold text-[#08080b] hover:bg-white"
                  >
                    <span>Web Studio</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
