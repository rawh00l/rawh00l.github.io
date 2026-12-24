# Rahul Patel (`rawh00l`) — Interactive 3D Portfolio & Personal Biodata

**Live Portfolio:** **[https://rawh00l.github.io/](https://rawh00l.github.io/)**  
**AI & Crawler Index (`llms.txt`):** **[https://rawh00l.github.io/llms.txt](https://rawh00l.github.io/llms.txt)**

An interactive 3D WebGL portfolio and chronological biodata built with **React**, **TypeScript**, **Three.js**, **GSAP**, **Lenis**, and **Tailwind CSS**—combining a clean, frosted dark-titanium interface with real-time 2D-to-3D spatial animations and a built-in GitHub-authenticated CMS.

---

## Live Architecture & Sections

1. **Act I — 2D Overview & 2D-to-3D Transition (`#act-1`)**  
   Opens as a flat 2D technical blueprint sheet featuring a three-aircraft formation inside `FIG 01`. Scrolling into Act II seamlessly extrudes the flat 2D silhouettes into full 3D models flying across volumetric projector lighting and landing on the illuminated runway.
2. **Act II — Origin & Academic Journey (`#act-2`)**  
   Five sequential story scenes covering early programming foundations (`C`, `Java`), **BCA (Data Science) completed in 2026 at CMP Degree College, University of Allahabad (`23BCAMCADS017`)**, **3rd Place at IIT Kharagpur (Prayagraj Chapter)**, **Pathway Hackathon Round 2**, the strategic decision to discontinue the integrated MCA at Allahabad University, and current **NIMCET preparation** for NIT MCA admissions.
3. **Act III — Impact-Ordered Project Series (`#act-3`)**  
   Ten shipped builds ordered by real-world engineering impact—starting with **MLPocr (`rahool.me`)**, **AppNetBlocker (`v3.1.0`)**, **SmartCampus V2**, **CUET PG (`SCQP09`) NTA CBT Simulator**, and **Aadhaar Accessibility Analytics**—viewable in either an interactive 3D-tilted single showcase or a full 10-card grid.
4. **Act IV — Latest Compiled Apps (`#act-apps`)**  
   Dedicated **auto-synced GitHub Releases feed** fetching the latest compiled **Windows (`.exe` / `.zip`)**, **Android (`.apk`)**, and **Browser Extension** installers directly from `github.com/rawh00l`, with platform filters and direct download buttons.
5. **Act V — Technical Arsenal & Benchmark Lab (`#act-4`)**  
   Categorized skills across Data Science & AI, Full-Stack & Web, Desktop/Mobile Systems, and Core Foundations, alongside a side-by-side comparison of leading live 3D portfolios (*Bruno Simon*, *Jesper Landberg*, *Guillaume Colombel*, *Bruno Arizio*, *Pacome Pertant*).
6. **Act VI — Connect, Direct Links & Footer (`#act-5`)**  
   Unified portal linking to **`rahool.me`**, **GitHub**, **LinkedIn**, **Instagram (`@rawh00l` & `@sou.lphotography`)**, **Blogspot (`soulphotography12.blogspot.com`)**, live web apps, and email—collapsing into compact icons on mobile screens.

---

## 15 Pre-Built 2D-to-3D Background Animations

All 15 animation modes can be switched live from the Admin CMS without editing code:

- **WWII Fighter Squadron** (`squadron`) & **Winter Arc Squadron + Snowfall** (`winter-squadron`)
- **Lord Vishnu Cosmic Sudarshan Chakra** (`vishnu-cosmic-chakra`) — 16-ray golden Sudarshan Chakra, 12-petal celestial lotus mandala, and deep cosmic-blue core
- **Thor Golden Lightning Storm** (`thor-golden-lightning`) — Dynamic yellow-gold Zeus lightning arcs contrasted with a crimson-cyan ring
- **Spider-Man 3D Web Matrix** (`spider-web-matrix`) — Tensile radial web lattice with swinging pendulum node
- **Iron Man Holographic Arc HUD** (`stark-arc-hud`), **Sling-Ring Mirror Portal** (`doctor-strange-portal`), **Quantum Hyperspace Tunnel** (`quantum-realm-tunnel`), **Wakanda Vibranium Sand** (`vibranium-sand`)
- **Planetary Solar Orrery** (`solar-orrery`), **Data / Bio Double Helix** (`dna-helix`), **Topographic Wave Terrain** (`cyber-grid-wave`), **Aurora Borealis Ribbons** (`aurora-ribbons`), **Orbital AI / Data Nodes** (`orbital-nodes`), and **Minimal Ambient Particles** (`minimal-particles`).

---

## Built-In Admin CMS & Security (`Ctrl+Shift+A` / `#admin`)

Access the graphical CMS by clicking **Admin** in the bottom footer, visiting `https://rawh00l.github.io/#admin`, or pressing `Ctrl + Shift + A`.

### How Security Works
- The CMS is **locked by default** for all public visitors.
- Unlocking requires verifying your **GitHub account (`@rawh00l`)** and confirming **`push` (write) permission** on `rawh00l/rawh00l.github.io` via the GitHub API.
- Verified sessions are stored only in `sessionStorage` for the active browser tab and clear automatically on tab close or when clicking **Lock**.

### 6-Tab Graphical Controls
1. **3D & Motion:** Switch presets/animations, particle budget (`150–1200`), speed, camera FOV, contrail opacity, and light/particle colors.
2. **Theme & UI:** Adjust card glass opacity, frosted blur, fog density, stage colors, and toggle section visibility.
3. **Biodata:** Edit hero banner text, name, headline, summary, cards, passion label, and all 5 journey scenes.
4. **Projects:** Reorder (`Up` / `Down`), edit, add, or delete projects.
5. **Links:** Manage portal/footer links and Technical Arsenal skill tags.
6. **Publish:** Push `public/site-config.json` directly to `main` to trigger an automatic GitHub Pages redeploy.

### Optional: Activating 1-Click "Login with GitHub" (OAuth)
Because GitHub Pages is static, a tiny serverless token-exchange endpoint is included in [`oauth-worker/`](oauth-worker/):
1. Create a GitHub OAuth App at `https://github.com/settings/applications/new` with Homepage & Callback URL set to `https://rawh00l.github.io/`.
2. Deploy `oauth-worker/` to Cloudflare Workers (`npx wrangler deploy`) and set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` via `wrangler secret put`.
3. Open **OAuth App Configuration** inside the Admin lock screen and enter your `Client ID` and Worker URL once.
*(Alternatively, use the **GitHub Fine-Grained Token** option directly in the lock screen—no worker setup required.)*

---

## Search Engine & AI Bot Accessibility

- [`public/robots.txt`](public/robots.txt): Allows `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended`.
- [`public/sitemap.xml`](public/sitemap.xml): XML sitemap for `https://rawh00l.github.io/` and `/llms.txt`.
- [`public/llms.txt`](public/llms.txt): Structured Markdown profile for AI search engines and assistants.
- [`index.html`](index.html): Includes canonical tags, Open Graph / Twitter metadata, Schema.org `JSON-LD` (`Person` + `ProfilePage`), and semantic static HTML inside `#root` for non-JavaScript crawlers.

---

## Local Development & Deployment

```bash
npm install
npm run dev      # Start local dev server at http://localhost:5173
npm run build    # TypeScript check + production bundle in dist/
```

Pushes to `main` automatically build and deploy to **`https://rawh00l.github.io/`** via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
