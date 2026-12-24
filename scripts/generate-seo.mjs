import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DIRECT_LINKS,
  JOURNEY_SCENES,
  PROFILE,
  PROJECT_REELS,
  TECHNICAL_ARSENAL,
} from '../src/data/portfolioData.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

function generateLlmsTxt() {
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    `# ${PROFILE.name} (${PROFILE.handle}) — Portfolio & Personal Biodata`,
    '',
    `> Official portfolio and chronological biodata of ${PROFILE.name} (\`${PROFILE.handle}\`), BCA (Data Science) graduate from CMP Degree College, University of Allahabad (2026), software developer, and NIMCET 2027 aspirant targeting top NITs. ${PROFILE.availability}.`,
    '',
    '## Identity & Quick Facts',
    `- **Full Name:** ${PROFILE.name}`,
    `- **Handle / Web Studio:** \`${PROFILE.handle}\` / \`${PROFILE.alias}\``,
    `- **Academic ID:** \`${PROFILE.rollId}\``,
    `- **Location:** ${PROFILE.fullLocation}`,
    `- **Availability:** ${PROFILE.availability}`,
    `- **Education & Decision:** Completed BCA (Data Science) in 2026 at CMP Degree College, University of Allahabad (AU). Left AU Integrated MCA to target top NITs via NIMCET 2027.`,
    `- **Interests:** ${PROFILE.passionLabel}`,
    `- **Primary Email:** ${PROFILE.emailPrimary}`,
    `- **Academic Email:** ${PROFILE.emailAcademic}`,
    `- **Résumé (PDF):** https://rawh00l.github.io${PROFILE.resumeUrl}`,
    '',
    '## Official Profiles & Websites',
    ...DIRECT_LINKS.map((l) => `- **${l.label}:** ${l.url} — ${l.sublabel}`),
    '- **Portfolio URL:** https://rawh00l.github.io/',
    '',
    '## Academic & Competitive Milestones',
    ...JOURNEY_SCENES.map(
      (j, idx) => `${idx + 1}. **${j.title}** (${j.era}) — ${j.summary}`
    ),
    '',
    `## Projects (${PROJECT_REELS.length} Shipped Builds, Ordered by Impact)`,
    ...PROJECT_REELS.map((p, idx) => {
      const livePart = p.liveUrl ? ` | Live: ${p.liveUrl}` : '';
      return `${idx + 1}. **${p.title}** (${p.date}) — ${p.tagline}. Repo: ${p.githubUrl}${livePart}`;
    }),
    '',
    '## Technical Stack',
    ...TECHNICAL_ARSENAL.map((g) => `- **${g.group}:** ${g.items.join(', ')}`),
    '',
    `_Auto-generated from portfolioData.ts on ${today}_`,
    '',
  ];
  writeFileSync(resolve(rootDir, 'public/llms.txt'), lines.join('\n'), 'utf8');
}

function generateSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = new Map();
  urls.set('https://rawh00l.github.io/', { freq: 'weekly', priority: '1.0' });
  urls.set('https://rawh00l.github.io/llms.txt', { freq: 'weekly', priority: '0.8' });
  urls.set(`https://rawh00l.github.io${PROFILE.resumeUrl}`, { freq: 'monthly', priority: '0.8' });

  // Add project live URLs hosted on rawh00l.github.io plus canonical project anchors
  for (const p of PROJECT_REELS) {
    if (p.liveUrl && p.liveUrl.startsWith('https://rawh00l.github.io/')) {
      urls.set(p.liveUrl, { freq: 'monthly', priority: '0.8' });
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[...urls.entries()].map(
      ([loc, meta]) =>
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${meta.freq}</changefreq>\n    <priority>${meta.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  writeFileSync(resolve(rootDir, 'public/sitemap.xml'), xml, 'utf8');
}

generateLlmsTxt();
generateSitemapXml();
console.log(`Generated public/llms.txt and public/sitemap.xml from ${PROJECT_REELS.length} projects.`);
