import { useEffect, useState } from 'react';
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
  Lock,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import {
  PREBUILT_ENTITY_MODES,
  SCENE_PRESETS,
  type EntityMode,
  type SceneConfig,
  type ScenePresetId,
} from '../data/sceneConfig';
import type { SiteConfig, VisibleSections } from '../data/siteConfig';
import type { DirectLink, ProjectReel, TimelineScene } from '../data/portfolioData';

interface AdminSceneStudioProps {
  open: boolean;
  siteConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onResetToLive: () => void;
  onClose: () => void;
}

const SESSION_TOKEN_KEY = 'rawh00l_admin_session_token';
const SESSION_USER_KEY = 'rawh00l_admin_session_user';
const OAUTH_STATE_KEY = 'rawh00l_oauth_state';
const OAUTH_CLIENT_ID_KEY = 'rawh00l_oauth_client_id';
const OAUTH_BROKER_URL_KEY = 'rawh00l_oauth_broker_url';

const ENV_CLIENT_ID =
  (import.meta.env.VITE_GITHUB_CLIENT_ID as string | undefined) || 'Ov23li3lH7zsSUZR8oIE';
const ENV_BROKER_URL =
  (import.meta.env.VITE_OAUTH_WORKER_URL as string | undefined) ||
  'https://rawh00l-portfolio-oauth.pr918120.workers.dev';

async function verifyGitHubAccessToken(candidate: string): Promise<{ token: string; login: string }> {
  const headers = {
    Authorization: `Bearer ${candidate}`,
    Accept: 'application/vnd.github+json',
  };
  const userRes = await fetch('https://api.github.com/user', { headers });
  if (!userRes.ok) {
    throw new Error(`GitHub rejected authentication (HTTP ${userRes.status}).`);
  }
  const user = (await userRes.json()) as { login?: string };
  if ((user.login || '').toLowerCase() !== 'rawh00l') {
    throw new Error(`Unauthorized GitHub account (@${user.login || 'unknown'}). Only @rawh00l is admin.`);
  }

  const repoRes = await fetch('https://api.github.com/repos/rawh00l/rawh00l.github.io', { headers });
  if (!repoRes.ok) {
    throw new Error('Could not verify repository permissions on rawh00l/rawh00l.github.io.');
  }
  const repo = (await repoRes.json()) as { permissions?: { push?: boolean } };
  if (!repo.permissions?.push) {
    throw new Error('GitHub session lacks write/push permission on rawh00l.github.io.');
  }

  return { token: candidate, login: user.login || 'rawh00l' };
}

export function AdminSceneStudio({
  open,
  siteConfig,
  onChange,
  onResetToLive,
  onClose,
}: AdminSceneStudioProps) {
  const [tab, setTab] = useState<'scene' | 'theme' | 'biodata' | 'projects' | 'links' | 'publish'>('scene');
  const [tokenInput, setTokenInput] = useState('');
  const [verifiedToken, setVerifiedToken] = useState<string>(
    () => sessionStorage.getItem(SESSION_TOKEN_KEY) || ''
  );
  const [verifiedLogin, setVerifiedLogin] = useState<string>(
    () => sessionStorage.getItem(SESSION_USER_KEY) || ''
  );
  const [verifying, setVerifying] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showTokenFallback, setShowTokenFallback] = useState(false);
  const [showOAuthSetup, setShowOAuthSetup] = useState(false);
  const [oauthClientId, setOauthClientId] = useState(
    () => ENV_CLIENT_ID || localStorage.getItem(OAUTH_CLIENT_ID_KEY) || ''
  );
  const [oauthBrokerUrl, setOauthBrokerUrl] = useState(
    () => ENV_BROKER_URL || localStorage.getItem(OAUTH_BROKER_URL_KEY) || ''
  );

  const [copied, setCopied] = useState(false);
  const [publishStatus, setPublishStatus] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [editingProjIdx, setEditingProjIdx] = useState(0);
  const [editingSceneIdx, setEditingSceneIdx] = useState(0);

  // Handle GitHub OAuth redirect callback (?code=...&state=...) automatically
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const expectedState = sessionStorage.getItem(OAUTH_STATE_KEY);
    if (!code) return;

    const broker = (ENV_BROKER_URL || localStorage.getItem(OAUTH_BROKER_URL_KEY) || '').replace(/\/+$/, '');
    if (!broker) return;
    if (expectedState && state !== expectedState) {
      setAuthError('OAuth state mismatch. Please try Sign in with GitHub again.');
      return;
    }

    let cancelled = false;
    (async () => {
      setVerifying(true);
      setAuthError('');
      try {
        const redirectUri = `${window.location.origin}${window.location.pathname}`;
        const res = await fetch(broker, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirect_uri: redirectUri }),
        });
        const data = (await res.json()) as { access_token?: string; error?: string };
        if (!res.ok || !data.access_token) {
          throw new Error(data.error || 'OAuth token exchange failed.');
        }
        const verified = await verifyGitHubAccessToken(data.access_token);
        if (cancelled) return;
        sessionStorage.setItem(SESSION_TOKEN_KEY, verified.token);
        sessionStorage.setItem(SESSION_USER_KEY, verified.login);
        sessionStorage.removeItem(OAUTH_STATE_KEY);
        setVerifiedToken(verified.token);
        setVerifiedLogin(verified.login);
        window.history.replaceState({}, '', `${window.location.pathname}#admin`);
      } catch (err) {
        if (!cancelled) {
          setAuthError(err instanceof Error ? err.message : 'GitHub OAuth login failed.');
        }
      } finally {
        if (!cancelled) setVerifying(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-check stored session token on mount if present
  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (!saved || verifiedLogin) return;
    setVerifiedToken(saved);
  }, [verifiedLogin]);

  if (!open) return null;

  const startGitHubOAuth = () => {
    const cid = oauthClientId.trim();
    const broker = oauthBrokerUrl.trim();
    if (!cid || !broker) {
      setShowOAuthSetup(true);
      setAuthError('Link your GitHub OAuth Client ID & Worker URL once below to enable 1-click Login with GitHub.');
      return;
    }
    try {
      localStorage.setItem(OAUTH_CLIENT_ID_KEY, cid);
      localStorage.setItem(OAUTH_BROKER_URL_KEY, broker);
    } catch {
      // ignore
    }
    const state = crypto.randomUUID();
    sessionStorage.setItem(OAUTH_STATE_KEY, state);
    const redirectUri = `${window.location.origin}${window.location.pathname}`;
    const authUrl = new URL('https://github.com/login/oauth/authorize');
    authUrl.searchParams.set('client_id', cid);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', 'public_repo');
    authUrl.searchParams.set('state', state);
    window.location.assign(authUrl.toString());
  };

  const verifyAdminIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = tokenInput.trim();
    if (!candidate) {
      setAuthError('Enter your GitHub Personal Access Token to verify identity.');
      return;
    }
    setVerifying(true);
    setAuthError('');
    try {
      const verified = await verifyGitHubAccessToken(candidate);
      sessionStorage.setItem(SESSION_TOKEN_KEY, verified.token);
      sessionStorage.setItem(SESSION_USER_KEY, verified.login);
      setVerifiedToken(verified.token);
      setVerifiedLogin(verified.login);
      setTokenInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const lockAdminSession = () => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_USER_KEY);
    setVerifiedToken('');
    setVerifiedLogin('');
    setAuthError('');
    setPublishStatus('');
  };

  const { scene, profile, journey, projects, links, arsenal, visibleSections } = siteConfig;

  const updateScene = <K extends keyof SceneConfig>(key: K, value: SceneConfig[K]) => {
    onChange({ ...siteConfig, scene: { ...scene, [key]: value } });
  };

  const updateProfile = <K extends keyof typeof profile>(key: K, value: string) => {
    onChange({ ...siteConfig, profile: { ...profile, [key]: value } });
  };

  const toggleSection = (key: keyof VisibleSections) => {
    onChange({
      ...siteConfig,
      visibleSections: { ...visibleSections, [key]: !visibleSections[key] },
    });
  };

  const applyPreset = (id: ScenePresetId) => {
    onChange({ ...siteConfig, scene: { ...SCENE_PRESETS[id].config } });
  };

  const updateJourneyField = <K extends keyof TimelineScene>(
    idx: number,
    key: K,
    value: TimelineScene[K]
  ) => {
    const next = journey.map((j, i) => (i === idx ? { ...j, [key]: value } : j));
    onChange({ ...siteConfig, journey: next });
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
      reelNumber: '01',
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

  const updateLinkField = <K extends keyof DirectLink>(
    idx: number,
    key: K,
    value: DirectLink[K]
  ) => {
    const next = links.map((l, i) => (i === idx ? { ...l, [key]: value } : l));
    onChange({ ...siteConfig, links: next });
  };

  const addNewLink = () => {
    const next: DirectLink = {
      id: `custom-${Date.now()}`,
      label: 'New Link',
      sublabel: 'Description',
      url: 'https://',
      category: 'profile',
      accent: 'gold',
    };
    onChange({ ...siteConfig, links: [...links, next] });
  };

  const deleteLink = (idx: number) => {
    if (links.length <= 1) return;
    onChange({ ...siteConfig, links: links.filter((_, i) => i !== idx) });
  };

  const updateArsenalItems = (idx: number, csv: string) => {
    const items = csv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const next = arsenal.map((g, i) => (i === idx ? { ...g, items } : g));
    onChange({ ...siteConfig, arsenal: next });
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
    if (!verifiedToken) {
      setPublishStatus('Session locked. Verify admin identity first.');
      return;
    }
    setPublishing(true);
    setPublishStatus('Fetching live site-config.json SHA...');
    try {
      const apiUrl = 'https://api.github.com/repos/rawh00l/rawh00l.github.io/contents/public/site-config.json';
      const headers = {
        Authorization: `Bearer ${verifiedToken}`,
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
      setPublishStatus('Pushing update to GitHub...');
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: `CMS publish (${scene.preset})`,
          content,
          sha,
          branch: 'main',
        }),
      });
      if (!putRes.ok) {
        const err = await putRes.text();
        setPublishStatus(`Publish failed (${putRes.status}): ${err.slice(0, 120)}`);
      } else {
        setPublishStatus('Published! GitHub Actions is deploying rawh00l.github.io (~30s).');
      }
    } catch (e) {
      setPublishStatus(`Error: ${e instanceof Error ? e.message : 'Network error'}`);
    } finally {
      setPublishing(false);
    }
  };

  const activeProj = projects[Math.min(editingProjIdx, projects.length - 1)];
  const activeScene = journey[Math.min(editingSceneIdx, journey.length - 1)];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-sm p-2.5 sm:p-5">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#111217]/96 p-4 sm:p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            {verifiedLogin ? (
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            ) : (
              <Lock className="h-4 w-4 text-[#d4b475]" />
            )}
            <div>
              <h3 className="font-display text-base font-bold text-[#f5f5f7]">
                {verifiedLogin ? `Admin CMS (@${verifiedLogin})` : 'Admin Identity Verification'}
              </h3>
              <p className="font-mono-tech text-[10px] text-[#8e8e93]">
                {verifiedLogin
                  ? 'Verified via GitHub API • Full Site Control Unlocked'
                  : 'Restricted to @rawh00l • Public Visitors Cannot Access'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {verifiedLogin && (
              <button
                onClick={lockAdminSession}
                title="Lock & Sign Out Admin"
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-white/12 px-2 py-1.5 text-[10px] font-mono-tech text-[#a1a1a6] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Lock</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-white/12 p-1.5 text-[#a1a1a6] hover:text-white"
              aria-label="Close Admin Panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* LOCKED STATE: LOGIN WITH GITHUB OAUTH + TOKEN FALLBACK */}
        {!verifiedLogin ? (
          <div className="space-y-4 py-2">
            <div className="rounded-xl border border-white/12 bg-white/[0.03] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#f5f5f7]">
                <Lock className="h-4 w-4 text-[#d4b475]" />
                <span>GitHub Authentication Required</span>
              </div>
              <p className="text-xs text-[#a1a1a6] leading-relaxed">
                Sign in with your <code className="text-[#f5f5f7]">@rawh00l</code> GitHub account to verify admin identity and unlock full-site editing &amp; publishing.
              </p>
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {authError}
              </div>
            )}

            {/* Primary 1-Click Login with GitHub */}
            <button
              type="button"
              onClick={startGitHubOAuth}
              disabled={verifying}
              className="cursor-pointer w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#f5f5f7] px-5 py-3 text-xs sm:text-sm font-semibold text-[#08080b] hover:bg-white transition-all disabled:opacity-50"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>{verifying ? 'Verifying GitHub Session...' : 'Login with GitHub'}</span>
            </button>

            {/* Optional 1-Time OAuth App Linker */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setShowOAuthSetup((v) => !v)}
                className="cursor-pointer w-full flex items-center justify-between px-3.5 py-2.5 text-[11px] font-mono-tech text-[#a1a1a6] hover:text-white"
              >
                <span>OAuth App Configuration ({oauthClientId && oauthBrokerUrl ? 'Ready' : 'Setup Needed'})</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showOAuthSetup ? 'rotate-180' : ''}`} />
              </button>
              {showOAuthSetup && (
                <div className="px-3.5 pb-3.5 space-y-2.5 border-t border-white/10 pt-3">
                  <p className="text-[11px] text-[#8e8e93] leading-relaxed">
                    GitHub Pages requires a GitHub OAuth App + the included Cloudflare Worker (<code className="text-[#d1d1d6]">oauth-worker/</code>) to exchange the OAuth code securely.
                  </p>
                  <div className="flex items-center justify-between text-[11px] font-mono-tech">
                    <span className="text-[#a1a1a6]">Callback URL: <code className="text-[#f5f5f7]">https://rawh00l.github.io/</code></span>
                    <a
                      href="https://github.com/settings/applications/new"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#d4b475] hover:underline"
                    >
                      <span>New OAuth App</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <input
                    type="text"
                    value={oauthClientId}
                    onChange={(e) => setOauthClientId(e.target.value)}
                    placeholder="GitHub OAuth Client ID (e.g. Ov23li...)"
                    className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7] placeholder:text-[#6e6e73]"
                  />
                  <input
                    type="url"
                    value={oauthBrokerUrl}
                    onChange={(e) => setOauthBrokerUrl(e.target.value)}
                    placeholder="OAuth Worker URL (e.g. https://rawh00l-portfolio-oauth.<sub >.workers.dev)"
                    className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7] placeholder:text-[#6e6e73]"
                  />
                </div>
              )}
            </div>

            {/* Collapsible Direct Token Verification Fallback */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setShowTokenFallback((v) => !v)}
                className="cursor-pointer w-full flex items-center justify-between px-3.5 py-2.5 text-[11px] font-mono-tech text-[#a1a1a6] hover:text-white"
              >
                <span>Or verify with GitHub Fine-Grained Token</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showTokenFallback ? 'rotate-180' : ''}`} />
              </button>
              {showTokenFallback && (
                <form onSubmit={verifyAdminIdentity} className="px-3.5 pb-3.5 space-y-2.5 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between text-[11px] font-mono-tech">
                    <span className="text-[#8e8e93]">Fine-Grained PAT (Contents: Write)</span>
                    <a
                      href="https://github.com/settings/personal-access-tokens/new"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#d1d1d6] hover:text-white"
                    >
                      <span>Create Token</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <input
                    type="password"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="github_pat_..."
                    className="w-full rounded-xl border border-white/18 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7] placeholder:text-[#6e6e73]"
                  />
                  <button
                    type="submit"
                    disabled={verifying}
                    className="cursor-pointer w-full inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-xs font-semibold text-[#f5f5f7] hover:bg-white/15 disabled:opacity-50"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>{verifying ? 'Verifying...' : 'Verify Token & Unlock'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* UNLOCKED STATE: FULL 6-TAB CUSTOMIZATION CMS */
          <>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              {(
                [
                  ['scene', '3D & Motion'],
                  ['theme', 'Theme & UI'],
                  ['biodata', 'Biodata'],
                  ['projects', 'Projects'],
                  ['links', 'Links'],
                  ['publish', 'Publish'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`cursor-pointer rounded-lg py-1.5 px-1 text-[10px] sm:text-[11px] font-mono-tech transition-colors ${
                    tab === id ? 'bg-[#f5f5f7] text-[#08080b] font-semibold' : 'text-[#a1a1a6] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 1: 3D SCENE & ANIMATION */}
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
                    Pre-Built 3D Animations ({PREBUILT_ENTITY_MODES.length} Modes)
                  </label>
                  <select
                    value={scene.entityMode}
                    onChange={(e) => updateScene('entityMode', e.target.value as EntityMode)}
                    className="w-full rounded-xl border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
                  >
                    {PREBUILT_ENTITY_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#8e8e93]">
                    {PREBUILT_ENTITY_MODES.find((m) => m.id === scene.entityMode)?.summary}
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                      <span>Particle Density</span>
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
                      <span>Flight &amp; Motion Speed</span>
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
                      <span>3D Camera Lens (FOV)</span>
                      <span>{scene.cameraFov}°</span>
                    </div>
                    <input
                      type="range"
                      min={35}
                      max={65}
                      step={1}
                      value={scene.cameraFov}
                      onChange={(e) => updateScene('cameraFov', Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                      <span>Wingtip Contrail Opacity</span>
                      <span>{Math.round(scene.trailOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.04}
                      value={scene.trailOpacity}
                      onChange={(e) => updateScene('trailOpacity', Number(e.target.value))}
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
                    <label className="text-[11px] font-mono-tech text-[#a1a1a6] flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1.5">
                      <span>Particle A</span>
                      <input
                        type="color"
                        value={scene.particleColorA}
                        onChange={(e) => updateScene('particleColorA', e.target.value)}
                        className="h-5 w-7 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                    <label className="text-[11px] font-mono-tech text-[#a1a1a6] flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1.5">
                      <span>Particle B</span>
                      <input
                        type="color"
                        value={scene.particleColorB}
                        onChange={(e) => updateScene('particleColorB', e.target.value)}
                        className="h-5 w-7 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: THEME, GLASS & VISIBLE SECTIONS */}
            {tab === 'theme' && (
              <div className="space-y-4">
                <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                      <span>Card Glass Opacity</span>
                      <span>{Math.round(scene.glassOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={0.88}
                      step={0.02}
                      value={scene.glassOpacity}
                      onChange={(e) => updateScene('glassOpacity', Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                      <span>Card Frosted Blur</span>
                      <span>{scene.glassBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={1}
                      value={scene.glassBlur}
                      onChange={(e) => updateScene('glassBlur', Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-mono-tech text-[#d1d1d6] mb-1">
                      <span>Atmospheric Fog Density</span>
                      <span>{scene.fogDensity.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.005}
                      max={0.06}
                      step={0.002}
                      value={scene.fogDensity}
                      onChange={(e) => updateScene('fogDensity', Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <label className="text-[11px] font-mono-tech text-[#a1a1a6] flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1.5">
                      <span>Stage Bg</span>
                      <input
                        type="color"
                        value={scene.backgroundHex}
                        onChange={(e) => updateScene('backgroundHex', e.target.value)}
                        className="h-5 w-7 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                    <label className="text-[11px] font-mono-tech text-[#a1a1a6] flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1.5">
                      <span>Subtle Accent</span>
                      <input
                        type="color"
                        value={scene.accentHex}
                        onChange={(e) => updateScene('accentHex', e.target.value)}
                        className="h-5 w-7 bg-transparent border-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#a1a1a6] mb-2">
                    Visible Sections Toggle
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ['journey', 'II. Academic Journey'],
                        ['projects', 'III. Projects Series'],
                        ['apps', 'IV. Latest Apps'],
                        ['stack', 'V. Stack & Lab'],
                        ['connect', 'VI. Connect & Footer'],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-[#e5e5ea] cursor-pointer"
                      >
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          checked={visibleSections[key]}
                          onChange={() => toggleSection(key)}
                          className="accent-white"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: BIODATA & JOURNEY TIMELINE */}
            {tab === 'biodata' && (
              <div className="space-y-3">
                <div>
                  <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">
                    Hero Badge / Seasonal Banner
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
                    rows={2}
                    value={profile.subheadline}
                    onChange={(e) => updateProfile('subheadline', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-2 text-xs text-[#f5f5f7]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Education Card</label>
                    <input
                      type="text"
                      value={profile.educationCardTitle}
                      onChange={(e) => updateProfile('educationCardTitle', e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] uppercase text-[#8e8e93] mb-1">Focus Card</label>
                    <input
                      type="text"
                      value={profile.missionCardTitle}
                      onChange={(e) => updateProfile('missionCardTitle', e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                    />
                  </div>
                </div>

                {/* Edit Journey Milestones */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] uppercase text-[#a1a1a6]">
                      Edit Journey Scene ({editingSceneIdx + 1}/{journey.length})
                    </span>
                    <select
                      value={editingSceneIdx}
                      onChange={(e) => setEditingSceneIdx(Number(e.target.value))}
                      className="rounded-lg border border-white/15 bg-[#181920] px-2 py-1 text-[11px] text-[#f5f5f7]"
                    >
                      {journey.map((j, idx) => (
                        <option key={j.id} value={idx}>
                          {j.sceneNumber}: {j.title.slice(0, 26)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {activeScene && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={activeScene.title}
                        onChange={(e) => updateJourneyField(editingSceneIdx, 'title', e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                      />
                      <textarea
                        rows={2}
                        value={activeScene.summary}
                        onChange={(e) => updateJourneyField(editingSceneIdx, 'summary', e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#181920] px-3 py-1.5 text-xs text-[#f5f5f7]"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: PROJECTS & ORDER */}
            {tab === 'projects' && (
              <div className="space-y-3">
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

                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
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
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={activeProj.title}
                        onChange={(e) => updateProjectField(editingProjIdx, 'title', e.target.value)}
                        placeholder="Title"
                        className="col-span-2 rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-xs text-[#f5f5f7]"
                      />
                      <input
                        type="text"
                        value={activeProj.date}
                        onChange={(e) => updateProjectField(editingProjIdx, 'date', e.target.value)}
                        placeholder="Date"
                        className="rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-xs text-[#f5f5f7]"
                      />
                    </div>
                    <input
                      type="text"
                      value={activeProj.tagline}
                      onChange={(e) => updateProjectField(editingProjIdx, 'tagline', e.target.value)}
                      placeholder="Tagline"
                      className="w-full rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-xs text-[#f5f5f7]"
                    />
                    <textarea
                      rows={2}
                      value={activeProj.narrative}
                      onChange={(e) => updateProjectField(editingProjIdx, 'narrative', e.target.value)}
                      placeholder="Narrative"
                      className="w-full rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-xs text-[#f5f5f7]"
                    />
                    <input
                      type="text"
                      value={activeProj.techStack.join(', ')}
                      onChange={(e) =>
                        updateProjectField(
                          editingProjIdx,
                          'techStack',
                          e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                        )
                      }
                      placeholder="Tech stack (comma separated)"
                      className="w-full rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-[11px] text-[#f5f5f7]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="url"
                        value={activeProj.liveUrl || ''}
                        onChange={(e) => updateProjectField(editingProjIdx, 'liveUrl', e.target.value || undefined)}
                        placeholder="Live URL (optional)"
                        className="rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-[11px] text-[#f5f5f7]"
                      />
                      <input
                        type="url"
                        value={activeProj.githubUrl}
                        onChange={(e) => updateProjectField(editingProjIdx, 'githubUrl', e.target.value)}
                        placeholder="GitHub URL"
                        className="rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-[11px] text-[#f5f5f7]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: LINKS & TECHNICAL ARSENAL */}
            {tab === 'links' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] uppercase text-[#a1a1a6]">
                      Portal &amp; Profile Links ({links.length})
                    </span>
                    <button
                      onClick={addNewLink}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold text-[#08080b]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Link</span>
                    </button>
                  </div>
                  <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                    {links.map((lnk, idx) => (
                      <div key={lnk.id} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          type="text"
                          value={lnk.label}
                          onChange={(e) => updateLinkField(idx, 'label', e.target.value)}
                          className="col-span-4 rounded-lg border border-white/15 bg-[#181920] px-2 py-1 text-[11px] text-[#f5f5f7]"
                        />
                        <input
                          type="text"
                          value={lnk.url}
                          onChange={(e) => updateLinkField(idx, 'url', e.target.value)}
                          className="col-span-7 rounded-lg border border-white/15 bg-[#181920] px-2 py-1 text-[11px] text-[#d1d1d6]"
                        />
                        <button
                          onClick={() => deleteLink(idx)}
                          className="col-span-1 cursor-pointer p-1 text-[#a1a1a6] hover:text-rose-400"
                          title="Delete Link"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <span className="font-mono-tech text-[11px] uppercase text-[#a1a1a6]">
                    Technical Arsenal Skills (comma-separated)
                  </span>
                  {arsenal.map((grp, idx) => (
                    <div key={grp.group} className="space-y-1">
                      <div className="text-[10px] font-mono-tech text-[#8e8e93]">{grp.group}</div>
                      <input
                        type="text"
                        value={grp.items.join(', ')}
                        onChange={(e) => updateArsenalItems(idx, e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#181920] px-2.5 py-1.5 text-[11px] text-[#f5f5f7]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: PUBLISH TO GITHUB PAGES */}
            {tab === 'publish' && (
              <div className="space-y-3 rounded-xl border border-white/12 bg-white/[0.03] p-4">
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#f5f5f7]">
                  Publish Changes Live to rawh00l.github.io
                </div>
                <p className="text-xs text-[#a1a1a6]">
                  Verified as <code className="text-[#f5f5f7]">@{verifiedLogin}</code>. Click below to commit your updated <code className="text-[#f5f5f7]">site-config.json</code> directly to <code className="text-[#f5f5f7]">main</code>—GitHub Actions will automatically redeploy the live site for everyone.
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={publishToGitHub}
                    disabled={publishing}
                    className="cursor-pointer flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#f5f5f7] px-4 py-2.5 text-xs font-semibold text-[#08080b] hover:bg-white disabled:opacity-50"
                  >
                    <UploadCloud className="h-4 w-4" />
                    <span>{publishing ? 'Publishing...' : 'Publish Live to rawh00l.github.io'}</span>
                  </button>
                  <button
                    onClick={onResetToLive}
                    title="Reset local draft back to live published site-config.json"
                    className="cursor-pointer rounded-full border border-white/15 p-2.5 text-[#a1a1a6] hover:text-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                {publishStatus && (
                  <p className="text-[11px] font-mono-tech text-[#e5e5ea] bg-white/[0.04] rounded-lg px-3 py-2 border border-white/10">
                    {publishStatus}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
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
                    <span>Download JSON</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
