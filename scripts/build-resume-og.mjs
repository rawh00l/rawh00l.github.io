import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  JOURNEY_SCENES,
  PROFILE,
  PROJECT_REELS,
  TECHNICAL_ARSENAL,
} from '../src/data/portfolioData.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const scratchDir = resolve(rootDir, '.tmp-assets');
mkdirSync(scratchDir, { recursive: true });

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!existsSync(edgePath)) {
  throw new Error(`Microsoft Edge not found at ${edgePath}`);
}

// Fetch avatar into data URL so headless Edge renders reliably even offline/tight timing
let avatarSrc = PROFILE.avatarUrl;
try {
  const res = await fetch(PROFILE.avatarUrl);
  if (res.ok) {
    const buf = Buffer.from(await res.arrayBuffer());
    avatarSrc = `data:image/png;base64,${buf.toString('base64')}`;
  }
} catch {
  // fallback to remote URL
}

// 1. Render Single-Page ATS-Clean Résumé HTML -> public/Rahul-Patel-Resume.pdf
const resumeHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${PROFILE.name} — Résumé</title>
  <style>
    @page { size: A4; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #111827;
      font-size: 9.6pt;
      line-height: 1.38;
      background: #fff;
    }
    header {
      border-bottom: 1.5px solid #111827;
      padding-bottom: 8px;
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
    }
    h1 { font-size: 20pt; letter-spacing: 0.4px; color: #09090b; }
    .subtitle { font-size: 10pt; font-weight: 600; color: #374151; margin-top: 2px; }
    .avail { font-size: 8.6pt; color: #065f46; font-weight: 600; margin-top: 3px; }
    .contact { text-align: right; font-size: 8.5pt; color: #374151; line-height: 1.45; }
    .contact a { color: #1d4ed8; text-decoration: none; }
    section { margin-bottom: 9px; }
    h2 {
      font-size: 9.5pt;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #111827;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 2px;
      margin-bottom: 5px;
    }
    .edu-row { display: flex; justify-content: space-between; font-weight: 600; font-size: 9.2pt; }
    .edu-sub { font-size: 8.6pt; color: #4b5563; margin-bottom: 4px; }
    .proj { margin-bottom: 5.5px; }
    .proj-head { display: flex; justify-content: space-between; gap: 8px; font-weight: 700; font-size: 9.2pt; }
    .proj-head span.date { font-weight: 500; font-size: 8.3pt; color: #4b5563; white-space: nowrap; }
    .proj-sub { font-size: 8.5pt; color: #374151; margin: 1px 0 2px; }
    ul { padding-left: 15px; }
    li { font-size: 8.5pt; color: #1f2937; margin-bottom: 1.5px; }
    .skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 14px; font-size: 8.5pt; }
    .skill-cat strong { color: #111827; }
    .ach-list li { margin-bottom: 2px; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${PROFILE.name}</h1>
      <div class="subtitle">${PROFILE.headline}</div>
      <div class="avail">${PROFILE.availability}</div>
    </div>
    <div class="contact">
      <div>${PROFILE.fullLocation}</div>
      <div><a href="mailto:${PROFILE.emailPrimary}">${PROFILE.emailPrimary}</a></div>
      <div>
        <a href="https://rawh00l.github.io/">rawh00l.github.io</a> •
        <a href="https://rahool.me">rahool.me</a>
      </div>
      <div>
        <a href="https://github.com/rawh00l">github.com/rawh00l</a> •
        <a href="https://www.linkedin.com/in/rahul-p-b164762a2">LinkedIn</a>
      </div>
    </div>
  </header>

  <section>
    <h2>Education &amp; Objective</h2>
    <div class="edu-row">
      <span>BCA (Data Science) — CMP Degree College, University of Allahabad</span>
      <span>2023 – 2026</span>
    </div>
    <div class="edu-sub">
      Completed BCA (Data Science) in 2026 (ID: ${PROFILE.rollId}). Left AU Integrated MCA to target top NITs via NIMCET 2027.
    </div>
  </section>

  <section>
    <h2>Technical Skills</h2>
    <div class="skills-grid">
      ${TECHNICAL_ARSENAL.map(
        (g) => `<div class="skill-cat"><strong>${g.group}:</strong> ${g.items.join(', ')}</div>`
      ).join('')}
    </div>
  </section>

  <section>
    <h2>Selected Projects (${PROJECT_REELS.length} Shipped Builds)</h2>
    ${PROJECT_REELS.slice(0, 6)
      .map(
        (p) => `
      <div class="proj">
        <div class="proj-head">
          <span>${p.title} <span style="font-weight:500;color:#4b5563">(${p.techStack.slice(0, 4).join(', ')})</span></span>
          <span class="date">${p.date}</span>
        </div>
        <div class="proj-sub">${p.tagline}${p.liveUrl ? ` — ${p.liveUrl}` : ''}</div>
        <ul>
          <li>${p.architecture[0]}</li>
          ${p.architecture[1] ? `<li>${p.architecture[1]}</li>` : ''}
        </ul>
      </div>`
      )
      .join('')}
    <div style="font-size:8.4pt;color:#374151;margin-top:2px;">
      <strong>Also shipped:</strong> ${PROJECT_REELS.slice(6)
        .map((p) => `${p.title} (${p.date})`)
        .join(' • ')} — all open source at github.com/rawh00l
    </div>
  </section>

  <section>
    <h2>Achievements &amp; Competitive Milestones</h2>
    <ul class="ach-list">
      <li><strong>3rd Place (2025–26):</strong> ${JOURNEY_SCENES[2].highlights[0].replace(/^3rd Place \(2025–26\) — /, '')}</li>
      <li><strong>Round 2 Qualifier (Sep 2025):</strong> Pathway Global Hackathon — Real-time Streaming &amp; LLM Analytics Engine</li>
      <li><strong>School-Level Champion:</strong> Multiple wins across competitive logic and programming contests (C, Java)</li>
    </ul>
  </section>
</body>
</html>`;

const resumeHtmlPath = resolve(scratchDir, 'resume.html');
writeFileSync(resumeHtmlPath, resumeHtml, 'utf8');
const resumePdfPath = resolve(rootDir, 'public/Rahul-Patel-Resume.pdf');

execFileSync(edgePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${resumePdfPath}`,
  pathToFileURL(resumeHtmlPath).href,
]);

// 2. Render 1200x630 Social Share Open Graph Card -> public/og-card.png
const ogHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1200px;
      height: 630px;
      overflow: hidden;
      background: radial-gradient(circle at 80% 25%, rgba(212, 180, 117, 0.16), transparent 45%),
                  radial-gradient(circle at 18% 82%, rgba(92, 225, 230, 0.12), transparent 42%),
                  #08080b;
      color: #f5f5f7;
      font-family: 'Segoe UI', Arial, sans-serif;
      display: flex;
      align-items: center;
      padding: 58px 64px;
      border: 1px solid rgba(255,255,255,0.08);
    }
    .grid {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      gap: 44px;
    }
    .left { flex: 1; }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      border: 1px solid rgba(255,255,255,0.18);
      background: rgba(255,255,255,0.05);
      border-radius: 999px;
      padding: 8px 18px;
      font-size: 16px;
      color: #e5e5ea;
      margin-bottom: 24px;
    }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: #34d399; }
    h1 { font-size: 68px; font-weight: 800; letter-spacing: -1.5px; line-height: 1.02; text-transform: uppercase; }
    .handle { font-size: 24px; color: #d4b475; font-family: monospace; margin-bottom: 10px; }
    .role { font-size: 26px; color: #d1d1d6; font-weight: 600; margin-top: 14px; line-height: 1.3; }
    .meta {
      margin-top: 28px;
      display: flex;
      gap: 18px;
      font-family: monospace;
      font-size: 18px;
      color: #adadb6;
    }
    .badge {
      border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.04);
      padding: 8px 14px;
      border-radius: 10px;
    }
    .avatar-wrap {
      width: 290px;
      height: 290px;
      border-radius: 36px;
      padding: 6px;
      background: linear-gradient(145deg, rgba(212,180,117,0.7), rgba(92,225,230,0.35));
      box-shadow: 0 28px 60px rgba(0,0,0,0.65);
      flex-shrink: 0;
    }
    .avatar-wrap img {
      width: 100%;
      height: 100%;
      border-radius: 30px;
      object-fit: cover;
      display: block;
    }
  </style>
</head>
<body>
  <div class="grid">
    <div class="left">
      <div class="pill"><span class="dot"></span> ${PROFILE.availability}</div>
      <div class="handle">@${PROFILE.handle} • ${PROFILE.location}</div>
      <h1>${PROFILE.name}</h1>
      <div class="role">${PROFILE.headline}</div>
      <div class="meta">
        <div class="badge">BCA Data Science (2026)</div>
        <div class="badge">${PROJECT_REELS.length} Shipped Builds</div>
        <div class="badge">rahool.me</div>
      </div>
    </div>
    <div class="avatar-wrap">
      <img src="${avatarSrc}" alt="${PROFILE.name}" />
    </div>
  </div>
</body>
</html>`;

const ogHtmlPath = resolve(scratchDir, 'og.html');
writeFileSync(ogHtmlPath, ogHtml, 'utf8');
const ogPngPath = resolve(rootDir, 'public/og-card.png');

execFileSync(edgePath, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--window-size=1200,630',
  `--screenshot=${ogPngPath}`,
  pathToFileURL(ogHtmlPath).href,
]);

rmSync(scratchDir, { recursive: true, force: true });
console.log(`Generated ${resumePdfPath} and ${ogPngPath}`);
