import { useState } from 'react';
import {
  X,
  Sliders,
  Download,
  Copy,
  UploadCloud,
  RotateCcw,
  Check,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  SCENE_PRESETS,
  type EntityMode,
  type SceneConfig,
  type ScenePresetId,
} from '../data/sceneConfig';
import type { SiteConfig } from '../data/siteConfig';
import type { ProjectReel } from '../data/portfolioData';

interface AdminSceneStudioProps {
  open: boolean;
  siteConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onResetToLive: () => void;
  onClose: () => void;
}

const GITHUB_TOKEN_KEY = 'rawh00l_gh_publish_token';

export function AdminSceneStudio({
  open,
  siteConfig,
  onChange,
  onResetToLive,
  onClose,
}: AdminSceneStudioProps) {
  const [tab, setTab] = useState<'scene' | 'biodata' | 'projects' | 'publish'>('scene');
  const [copied, setCopied] = useState(false);
  const [ghToken, setGhToken] = useState(() => localStorage.getItem(GITHUB_TOKEN_KEY) || '');
  const [publishStatus, setPublishStatus] = useState<string>('');
  const [publishing, setPublishing] = useState(false);
  const [editingProjIdx, setEditingProjIdx] = useState<number>(0);

  if (!open) return null;

  const { scene, profile, projects } = siteConfig;

  const updateScene = <K extends keyof SceneConfig>(key: K, value: SceneConfig[K]) => {
    onChange({ ...siteConfig, scene: { ...scene, [key]: value } });
  };

  const updateProfile = <K extends keyof typeof profile>(key: K, value: string) => {
    onChange({ ...siteConfig, profile: { ...profile, [key]: value } });
  };

  const applyPreset = (id: ScenePresetId) => {
    onChange({ ...siteConfig, scene: { ...SCENE_PRESETS[id].config } });
  };

  const moveProject = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    const renumbered = copy.map((p, i) => ({
      ...p,
      reelNumber: String(i + 1).padStart(2, '0'),
    }));
    onChange({ ...siteConfig, projects: renumbered });
    setEditingProjIdx(target);
  };

  const updateProjectField = <K extends keyof ProjectReel>(
    idx: number,
    key: K,
    value: ProjectReel[K]
  ) => {
    const copy = projects.map((p, i) => (i === idx ? { ...p, [key]: value } : p));
    onChange({ ...siteConfig, projects: copy });
  };

  const addNewProject = () => {
    const newProj: ProjectReel = {
      reelNumber: String(projects.length + 1).padStart(2, '0'),
      date: '2027',
      title: 'New Project',
      tagline: 'Short subtitle describing what it does',
      genre: 'AI / FULL-STACK',
      narrative: 'Describe the problem solved and architecture here.',
      architecture: ['Key technical highlight 1', 'Key technical highlight 2'],
      techStack: ['Python', 'React'],
      githubUrl: 'https://github.com/rawh00l',
      accentColor: '#f5b942',
      badgeText: 'NEW BUILD',
    };
    const nextList = [newProj, ...projects].map((p, i) => ({
      ...p,
      reelNumber: String(i + 1).padStart(2, '0'),
    }));
    onChange({ ...siteConfig, projects: nextList });
    setEditingProjIdx(0);
  };

  const deleteProject = (idx: number) => {
    if (projects.length <= 1) return;
    const nextList = projects
      .filter((_, i) => i !== idx)
      .map((p, i) => ({ ...p, reelNumber: String(i + 1).padStart(2, '0') }));
    onChange({ ...siteConfig, projects: nextList });
    setEditingProjIdx(Math.max(0, idx - 1));
  };

  const copyConfigJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(siteConfig, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadConfigJson = () => {
    const blob = new Blob([JSON.stringify(siteConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const publishToGitHub = async () => {
    if (!ghToken.trim()) {
      setPublishStatus('Enter a GitHub Fine-Grained Token with Contents: Write on rawh00l.github.io.');
      return;
    }
    try {
      localStorage.setItem(GITHUB_TOKEN_KEY, ghToken.trim());
    } catch {
      // ignore
    }
    setPublishing(true);
    setPublishStatus('Fetching current site-config.json SHA...');
    try {
      const apiUrl = 'https://api.github.com/repos/rawh00l/rawh00l.github.io/contents/public/site-config.json';
      const headers = {
        Authorization: `Bearer ${ghToken.trim()}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      };
      const getRes = await fetch(apiUrl, { headers });
      let sha: string | undefined;
      if (getRes.ok) {
        const meta = (await getRes.json()) as { sha?: string };
        sha = meta.sha;
      }
      const content = btoa(unescape(encodeURIComponent(JSON.stringify(siteConfig, null, 2) + '\n')));
      setPublishStatus('Committing updated site-config.json...');
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: `Update live site config (${scene.preset})`,
          content,
          sha,
          branch: 'main',
        }),
      });
      if (!putRes.ok) {
        const err = await putRes.text();
        setPublishStatus(`GitHub publish failed (${putRes.status}): ${err.slice(0, 120)}`);
      } else {
        setPublishStatus('Published! GitHub Actions is rebuilding rawh00l.github.io (~45s).');
      }
    } catch (e) {
      setPublishStatus(`Error: ${e instanceof Error ? e.message : 'Network error'}`);
    } finally {
      setPublishing(false);
    }
  };

  const activeProj = projects[Math.min(editingProjIdx, projects.length - 1)];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm p-2.5 sm:p-5">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#111217]/95 p-4 sm:p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-[#d4b475]" />
            <div>
              <h3 className="font-display text-base font-bold text-[#f5f5f7]">
                Full Site &amp; Scene Admin
              </h3>
              <p className="font-mono-tech text-[10px] text-[#8e8e93]">
                Ctrl+Shift+A or #admin • Live Edit &amp; GitHub Publish
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-white/12 p-1.5 text-[#a1a1a6] hover:text-white"
            aria-label="Close Admin Panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(
            [
              ['scene', '3D & Theme'],
              ['biodata', 'Biodata'],
              ['projects', 'Projects'],
              ['publish', 'Publish'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-mono-tech transition-colors ${
                tab === id ? 'bg-[#f5f5f7] text-[#08080b] font-semibold' : 'text-[#a1a1a6] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: 3D SCENE & THEME */}
        {tab === 'scene' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#a1a1a6]">
                Season &amp; Atmosphere Presets
              </label>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(SCENE_PRESETS) as ScenePresetId[]).map((id) => {
                  const p = SCENE_PRESETS[id];
                  const active = scene.preset === id;
                  return (
                    <button
                      key={id}
                      onClick={() => applyPreset(id)}
                      className={`cursor-pointer text-left rounded-xl border p-3 transition-all ${
                        active
                          ? 'border-white/45 bg-white/[0.10]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#f5f5f7]">{p.label}</div>
                      <div className="text-[11px] text-[#8e8e93] mt-0.5">{p.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#a1a1a6]">
                3D Background Entity Format
              </label>
              <select
                value={scene.entityMode}
                onChange={(e) => updateScene('entityMode', e.target.value as EntityMode)}
                className="w-full rounded-xl border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
              >
                <option value="squadron">WWII Squadron (2D → 3D)</option>
                <option value="winter-squadron">Winter Arc Squadron + Snowfall</option>
                <option value="orbital-nodes">Orbital AI / Data Nodes</option>
                <option value="minimal-particles">Minimal Ambient Particles</option>
              </select>
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div>
                <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                  <span>Particle Count</span>
                  <span>{scene.particleCount}</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={1200}
                  step={50}
                  value={scene.particleCount}
                  onChange={(e) => updateScene('particleCount', Number(e.target.value))}
                  className="w-full accent-white"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                  <span>Animation Speed</span>
                  <span>{scene.flightSpeed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.05}
                  value={scene.flightSpeed}
                  onChange={(e) => updateScene('flightSpeed', Number(e.target.value))}
                  className="w-full accent-white"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                  <span>Card Opacity (Transparency)</span>
                  <span>{Math.round(scene.glassOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={0.85}
                  step={0.02}
                  value={scene.glassOpacity}
                  onChange={(e) => updateScene('glassOpacity', Number(e.target.value))}
                  className="w-full accent-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="text-[11px] font-mono-tech text-[#a1a1a6] flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1.5">
                  <span>Key Light</span>
                  <input
                    type="color"
                    value={scene.keyLightColor}
                    onChange={(e) => updateScene('keyLightColor', e.target.value)}
                    className="h-5 w-7 bg-transparent border-0 cursor-pointer"
                  />
                </label>
                <label className="text-[11px] font-mono-tech text-[#a1a1a6] flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1.5">
                  <span>Rim Light</span>
                  <input
                    type="color"
                    value={scene.rimLightColor}
                    onChange={(e) => updateScene('rimLightColor', e.target.value)}
                    className="h-5 w-7 bg-transparent border-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BIODATA & TEXTS */}
        {tab === 'biodata' && (
          <div className="space-y-3">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">
                Top Badge / Seasonal Banner
              </label>
              <input
                type="text"
                value={scene.customAnnouncement}
                onChange={(e) => updateScene('customAnnouncement', e.target.value)}
                placeholder="Default: PERSONAL BIODATA & INTERACTIVE PORTFOLIO"
                className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => updateProfile('name', e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Passion Label</label>
                <input
                  type="text"
                  value={profile.passionLabel}
                  onChange={(e) => updateProfile('passionLabel', e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Headline</label>
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => updateProfile('headline', e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Bio Summary</label>
              <textarea
                rows={3}
                value={profile.subheadline}
                onChange={(e) => updateProfile('subheadline', e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Mission Title</label>
                <input
                  type="text"
                  value={profile.missionCardTitle}
                  onChange={(e) => updateProfile('missionCardTitle', e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Mission Subtitle</label>
                <input
                  type="text"
                  value={profile.missionCardSub}
                  onChange={(e) => updateProfile('missionCardSub', e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Primary Email</label>
              <input
                type="email"
                value={profile.emailPrimary}
                onChange={(e) => updateProfile('emailPrimary', e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
              />
            </div>
          </div>
        )}

        {/* TAB 3: PROJECTS & ORDER */}
        {tab === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] uppercase text-[#a1a1a6]">
                Reorder or Edit Projects ({projects.length})
              </span>
              <button
                onClick={addNewProject}
                className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold text-[#08080b]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {projects.map((p, idx) => (
                <div
                  key={`${p.title}-${idx}`}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                    idx === editingProjIdx
                      ? 'border-white/40 bg-white/[0.08]'
                      : 'border-white/10 bg-white/[0.02]'
                  }`}
                >
                  <button
                    onClick={() => setEditingProjIdx(idx)}
                    className="cursor-pointer flex-1 text-left truncate text-[#f5f5f7]"
                  >
                    <span className="font-mono-tech text-[10px] text-[#8e8e93] mr-2">#{p.reelNumber}</span>
                    {p.title}
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => moveProject(idx, -1)}
                      className="cursor-pointer p-1 text-[#a1a1a6] hover:text-white"
                      title="Move Up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => moveProject(idx, 1)}
                      className="cursor-pointer p-1 text-[#a1a1a6] hover:text-white"
                      title="Move Down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteProject(idx)}
                      className="cursor-pointer p-1 text-[#a1a1a6] hover:text-rose-400"
                      title="Delete Project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {activeProj && (
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <div className="font-mono-tech text-[10px] text-[#a1a1a6]">
                  EDITING PROJECT #{activeProj.reelNumber}
                </div>
                <input
                  type="text"
                  value={activeProj.title}
                  onChange={(e) => updateProjectField(editingProjIdx, 'title', e.target.value)}
                  placeholder="Project Title"
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                />
                <input
                  type="text"
                  value={activeProj.tagline}
                  onChange={(e) => updateProjectField(editingProjIdx, 'tagline', e.target.value)}
                  placeholder="Tagline"
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                />
                <textarea
                  rows={2}
                  value={activeProj.narrative}
                  onChange={(e) => updateProjectField(editingProjIdx, 'narrative', e.target.value)}
                  placeholder="Narrative"
                  className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="url"
                    value={activeProj.liveUrl || ''}
                    onChange={(e) => updateProjectField(editingProjIdx, 'liveUrl', e.target.value || undefined)}
                    placeholder="Live URL (optional)"
                    className="w-full rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-[11px] text-[#f5f5f7]"
                  />
                  <input
                    type="url"
                    value={activeProj.githubUrl}
                    onChange={(e) => updateProjectField(editingProjIdx, 'githubUrl', e.target.value)}
                    placeholder="GitHub URL"
                    className="w-full rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-[11px] text-[#f5f5f7]"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PUBLISH GLOBALLY */}
        {tab === 'publish' && (
          <div className="space-y-3 rounded-xl border border-white/12 bg-white/[0.03] p-4">
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#f5f5f7]">
              Publish Changes Globally to rawh00l.github.io
            </div>
            <p className="text-xs text-[#a1a1a6]">
              Your edits preview live right now in this browser. To push them for every visitor worldwide, export <code className="text-[#f5f5f7]">site-config.json</code> or push directly via GitHub:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={copyConfigJson}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-mono-tech text-[#f5f5f7] hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
              </button>
              <button
                onClick={downloadConfigJson}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-mono-tech text-[#f5f5f7] hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
              <a
                href="https://github.com/rawh00l/rawh00l.github.io/edit/main/public/site-config.json"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-mono-tech text-[#f5f5f7] hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Edit on GitHub</span>
              </a>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2">
              <input
                type="password"
                value={ghToken}
                onChange={(e) => setGhToken(e.target.value)}
                placeholder="GitHub PAT (Contents: Write on rawh00l.github.io)"
                className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7] placeholder:text-[#6e6e73]"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={publishToGitHub}
                  disabled={publishing}
                  className="cursor-pointer flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-2 text-xs font-semibold text-[#08080b] hover:bg-white disabled:opacity-50"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>{publishing ? 'Publishing...' : 'Push Live to rawh00l.github.io'}</span>
                </button>
                <button
                  onClick={onResetToLive}
                  title="Reset local overrides back to live repo config"
                  className="cursor-pointer rounded-full border border-white/15 p-2 text-[#a1a1a6] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
              {publishStatus && (
                <p className="text-[11px] font-mono-tech text-[#d1d1d6]">{publishStatus}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
