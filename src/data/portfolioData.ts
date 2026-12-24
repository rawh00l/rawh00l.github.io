export interface DirectLink {
  id: string;
  label: string;
  sublabel: string;
  url: string;
  category: 'profile' | 'live' | 'contact';
  accent: 'gold' | 'cyan' | 'emerald' | 'rose';
}

export interface TimelineScene {
  id: string;
  sceneNumber: string;
  era: string;
  title: string;
  subtitle: string;
  institution: string;
  summary: string;
  highlights: string[];
  tags: string[];
  status: 'COMPLETED' | 'MILESTONE' | 'PIVOT' | 'ACTIVE MISSION';
}

export interface ProjectReel {
  reelNumber: string;
  date: string;
  title: string;
  tagline: string;
  genre: string;
  narrative: string;
  architecture: string[];
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  liveLabel?: string;
  accentColor: string;
  badgeText: string;
}

export interface PortfolioBenchmark {
  name: string;
  url: string;
  visualSignature: string;
  transitionTechnique: string;
  coreStack: string;
  lessonAdopted: string;
}

export const PROFILE = {
  name: 'Rahul Patel',
  handle: 'rawh00l',
  alias: 'rahool.me',
  rollId: '23BCAMCADS017',
  location: 'Prayagraj, Uttar Pradesh, India',
  headline: 'Software Developer • Data Science Graduate • NIMCET Aspirant',
  subheadline:
    'BCA (Data Science) Graduate from CMP Degree College, University of Allahabad (2026) — forging AI, OCR, and privacy-first systems while preparing for NIMCET (NIT MCA).',
  passionLabel: 'Gaming & Photography',
  educationCardTitle: 'BCA Data Science',
  educationCardSub: 'Allahabad University (AU)',
  missionCardTitle: 'NIMCET Prep (NITs)',
  missionCardSub: 'Exited AU MCA • Aiming Higher',
  milestonesCardTitle: 'IIT KGP 3rd • 10+ Apps',
  milestonesCardSub: 'Pathway R2 • rahool.me',
  emailPrimary: 'pr918120@gmail.com',
  emailAcademic: '23BCAMCADS017@cmpcollege.ac.in',
};

export const DIRECT_LINKS: DirectLink[] = [
  {
    id: 'web-studio',
    label: 'rahool.me',
    sublabel: 'Personal Domain & MLPocr Web Studio',
    url: 'https://rahool.me',
    category: 'live',
    accent: 'gold',
  },
  {
    id: 'github',
    label: 'GitHub (@rawh00l)',
    sublabel: '11+ Public Repositories & Releases',
    url: 'https://github.com/rawh00l',
    category: 'profile',
    accent: 'cyan',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    sublabel: 'Rahul Patel — Professional Profile',
    url: 'https://www.linkedin.com/in/rahul-p-b164762a2',
    category: 'profile',
    accent: 'cyan',
  },
  {
    id: 'cbt-sim',
    label: 'CUET PG CBT Simulator',
    sublabel: 'Live NTA / TCS iON Interface',
    url: 'https://rawh00l.github.io/cuet-pg-cbt-simulator/',
    category: 'live',
    accent: 'emerald',
  },
  {
    id: 'aadhaar-app',
    label: 'Aadhaar Inclusion Analytics',
    sublabel: 'Live Streamlit Geospatial Dashboard',
    url: 'https://rahul7279-aadhaar-accessibility-inclusion-analytics-app-lxzvmf.streamlit.app/',
    category: 'live',
    accent: 'emerald',
  },
  {
    id: 'skillcheck',
    label: 'SkillCheck Portal',
    sublabel: 'Live Anti-Cheat Assessment Web App',
    url: 'https://quizeswize.netlify.app/',
    category: 'live',
    accent: 'emerald',
  },
  {
    id: 'taskflow',
    label: 'TaskFlow Suite',
    sublabel: 'Live Glassmorphism Weekly Planner',
    url: 'https://rahul-myproject.lovestoblog.com/my_project/index.php',
    category: 'live',
    accent: 'gold',
  },
  {
    id: 'instagram-personal',
    label: 'Instagram (@rawh00l)',
    sublabel: 'Personal Instagram Handle',
    url: 'https://www.instagram.com/rawh00l/',
    category: 'profile',
    accent: 'rose',
  },
  {
    id: 'instagram-photo',
    label: 'Instagram (@sou.lphotography)',
    sublabel: 'Photography Handle & Visual Reels',
    url: 'https://www.instagram.com/sou.lphotography',
    category: 'profile',
    accent: 'rose',
  },
  {
    id: 'photography',
    label: 'Blogspot (Soul Photography)',
    sublabel: 'soulphotography12.blogspot.com',
    url: 'https://soulphotography12.blogspot.com/?m=1',
    category: 'profile',
    accent: 'rose',
  },
  {
    id: 'email',
    label: 'Direct Email',
    sublabel: 'pr918120@gmail.com',
    url: 'mailto:pr918120@gmail.com',
    category: 'contact',
    accent: 'gold',
  },
];

export const JOURNEY_SCENES: TimelineScene[] = [
  {
    sceneNumber: 'SCENE 01',
    id: 'foundations',
    era: 'PRE-2023 • ORIGIN',
    title: 'Logic Foundations & School Champion',
    subtitle: 'First lines of code, competitive problem-solving, and curiosity for systems.',
    institution: 'Early Academic & Competitive Circuit',
    summary:
      'Started with foundational programming in C and Java, winning multiple school-level logic and coding championships while developing a fascination with computational systems.',
    highlights: [
      'School-level champion across multiple logic & programming contests',
      'Built strong fundamentals in C, Java, and algorithmic thinking',
    ],
    tags: ['C', 'Java', 'Algorithms', 'Logic'],
    status: 'COMPLETED',
  },
  {
    sceneNumber: 'SCENE 02',
    id: 'bca-au',
    era: '2023 – 2026 • ACT II',
    title: 'BCA (Data Science) — University of Allahabad',
    subtitle: 'Integrated BCA-MCA track (ID: 23BCAMCADS017) at CMP Degree College.',
    institution: 'CMP Degree College, University of Allahabad (AU)',
    summary:
      'Completed Bachelor of Computer Applications (Data Science) in 2026. Mastered statistical computing in R, numerical Python pipelines, data mining, deep learning, and secure full-stack engineering.',
    highlights: [
      'Completed BCA (Data Science) in 2026 with hands-on applied research',
      'Statistical Computing with R, Pandas/NumPy modeling, and SQL/PHP/FastAPI stacks',
      'Shipped production tools across Web, Windows Desktop, and Android',
    ],
    tags: ['BCA Data Science', 'Python', 'R', 'Data Mining', 'Deep Learning'],
    status: 'COMPLETED',
  },
  {
    sceneNumber: 'SCENE 03',
    id: 'competitive-wins',
    era: '2025 – 2026 • BREAKOUT',
    title: 'IIT Kharagpur Podium & Pathway Hackathon',
    subtitle: 'Testing engineering under pressure against live deadlines.',
    institution: 'IIT Kharagpur (Prayagraj Chapter) & Pathway Global Hackathon',
    summary:
      'Earned 3rd Place at the competitive coding/tech event hosted by IIT Kharagpur (Prayagraj Chapter) and advanced as a Round 2 Qualifier in the Pathway Hackathon building real-time streaming AI pipelines.',
    highlights: [
      '3rd Place — IIT Kharagpur Competitive Tech Event (Prayagraj Chapter)',
      'Round 2 Qualifier — Pathway Hackathon (real-time streaming LLM analytics)',
    ],
    tags: ['3rd Place IIT KGP', 'Pathway Round 2', 'Real-Time AI'],
    status: 'MILESTONE',
  },
  {
    sceneNumber: 'SCENE 04',
    id: 'mca-pivot',
    era: '2026 • THE PLOT TWIST',
    title: 'Discontinued Integrated MCA @ Allahabad University',
    subtitle: 'Choosing higher rigor over comfort after completing BCA.',
    institution: 'Strategic Academic Pivot (2026)',
    summary:
      'After completing BCA in 2026, made the bold, deliberate decision to discontinue the integrated MCA at Allahabad University—aiming instead for India’s premier National Institutes of Technology (NITs).',
    highlights: [
      'Exited integrated MCA intentionally post-BCA completion in 2026',
      'Committed to leveling up academic & technical environment at an NIT',
    ],
    tags: ['BCA Graduate 2026', 'Strategic Pivot', 'High Conviction'],
    status: 'PIVOT',
  },
  {
    sceneNumber: 'SCENE 05',
    id: 'nimcet-mission',
    era: 'LATE 2026 – PRESENT • ACTIVE MISSION',
    title: 'Mission NIT — NIMCET Preparation & Flagship Shipping',
    subtitle: 'Cracking NIMCET while shipping MLPocr, AppNetBlocker & CBT Simulators.',
    institution: 'NIMCET (NIT MCA Common Entrance Test)',
    summary:
      'Actively preparing full-throttle for NIMCET (Mathematics, Analytical Reasoning, Computer Awareness, English) while building real-world software—including MLPocr on rahool.me, AppNetBlocker v3.1.0, and an authentic NTA CBT exam simulator.',
    highlights: [
      'Preparing for NIMCET for MCA admission into top NITs',
      'Simultaneously maintaining rahool.me & cross-platform Windows/Android releases',
    ],
    tags: ['NIMCET 2027', 'NIT Target', 'Active Builder'],
    status: 'ACTIVE MISSION',
  },
];

// Ordered by real-world impact & flagship engineering value first
export const PROJECT_REELS: ProjectReel[] = [
  {
    reelNumber: '01',
    date: 'NOV–DEC 2026',
    title: 'MLPocr — Multi-Page Screen & Image OCR',
    tagline: 'Flagship Offline Windows, Android, Extension & Web OCR Studio (rahool.me)',
    genre: 'FLAGSHIP ECOSYSTEM / OCR',
    narrative:
      'Flagship multi-platform OCR ecosystem extracting coordinate-aligned text from slides, scrolling docs, PDFs, and handwritten notes—with zero API keys, zero telemetry, and instant clipboard output.',
    architecture: [
      'Windows v1.10.3 (.exe): Floating Capture Pill, Searchable PDF (invisible Ctrl+F layer), ZXing QR',
      'Android v1.10.2 (arm64/v7/x86_64): Offline Hindi/Devanagari pack, ML Kit QR, Compare Photo',
      'Chrome/Edge MV3 Web Clipper + Live Web Studio deployed at rahool.me',
    ],
    techStack: ['C# / Windows', 'Android', 'MV3 Extension', 'Tesseract', 'rahool.me'],
    githubUrl: 'https://github.com/rawh00l/multi-page-screen-ocr',
    liveUrl: 'https://rahool.me',
    liveLabel: 'Open rahool.me Studio',
    accentColor: '#f5b942',
    badgeText: 'FLAGSHIP • v1.10.3',
  },
  {
    reelNumber: '02',
    date: 'DEC 2026',
    title: 'AppNetBlocker (ANB)',
    tagline: 'Ultra-Minimal Per-App Internet Firewall for Windows & Android',
    genre: 'SYSTEMS SECURITY / FIREWALL',
    narrative:
      'Single-tap internet kill-switch per desktop app, Store package, Edge PWA, or Android app—crafted in a clean macOS/iOS System Settings aesthetic with zero telemetry.',
    architecture: [
      'Windows (PyQt6): Defender Firewall COM rules + Edge/Chrome PWA DNS isolation + permanent UAC-free service',
      'Android (Kotlin + Jetpack Compose): Rootless VpnService packet filtering',
      'v3.1.0: 5 curated themes, GitHub Releases auto-updater & one-click Restore All',
    ],
    techStack: ['Python', 'PyQt6', 'Kotlin', 'Jetpack Compose', 'VpnService', 'Defender API'],
    githubUrl: 'https://github.com/rawh00l/AppNetBlocker',
    accentColor: '#f43f5e',
    badgeText: 'LATEST • v3.1.0',
  },
  {
    reelNumber: '03',
    date: 'APR 2026',
    title: 'SmartCampus V2',
    tagline: 'Edge AI Face Recognition & GPS Anti-Proxy Attendance System',
    genre: 'EDGE AI / FULL-STACK',
    narrative:
      'Replaces paper registers and shared biometric scanners with smartphone-side Edge AI face embeddings and Haversine GPS classroom geofencing.',
    architecture: [
      'On-device MobileFaceNet (1KB embeddings) + Google ML Kit head-pose checks',
      'FastAPI + PostgreSQL + Alembic migrations with JWT session invalidation',
      'Haversine GPS math verifies physical presence inside classroom radius',
    ],
    techStack: ['FastAPI', 'PostgreSQL', 'MobileFaceNet', 'Google ML Kit', 'Docker'],
    githubUrl: 'https://github.com/rawh00l/Smart-Campus-V2',
    accentColor: '#5ce1e6',
    badgeText: 'EDGE AI + GPS',
  },
  {
    reelNumber: '04',
    date: 'NOV 2026',
    title: 'CUET PG (SCQP09) NTA CBT Simulator',
    tagline: 'Pixel-Faithful NTA / TCS iON Computer-Based Test Environment',
    genre: 'EXAM TECH / ZERO-DEPENDENCY',
    narrative:
      'Built directly out of real entrance exam prep—recreates the exact NTA / TCS iON 5-state palette, strict Save & Next locking rules, and topic-wise accuracy analytics 100% client-side.',
    architecture: [
      '4-stage authentic exam flow with exact 5-state NTA Question Palette',
      'Stream-scoped navigation, +4/-1 scoring, time-per-question telemetry',
      'Built-in plain-text & JSON MCQ importer + printable PDF scorecard',
    ],
    techStack: ['Zero-Dep JavaScript', 'HTML5', 'CSS3', 'localStorage', 'GitHub Actions'],
    githubUrl: 'https://github.com/rawh00l/cuet-pg-cbt-simulator',
    liveUrl: 'https://rawh00l.github.io/cuet-pg-cbt-simulator/',
    liveLabel: 'Launch CBT Simulator',
    accentColor: '#4ade80',
    badgeText: 'LIVE ON GITHUB PAGES',
  },
  {
    reelNumber: '05',
    date: 'APR 2026',
    title: 'Aadhaar Accessibility & Inclusion Analytics',
    tagline: 'Differential Privacy & Geo-Spatial Digital Identity Framework',
    genre: 'DATA SCIENCE / SOCIAL IMPACT',
    narrative:
      'A data-driven framework identifying underserved populations and stress zones across Aadhaar enrolment and updates, featuring high-depth district risk mapping for Bihar.',
    architecture: [
      'Inclusion Risk Score (IRS) & Aadhaar Service Stress Index (ASI)',
      'Laplace Differential Privacy (DP) for privacy-preserving demographic analytics',
      'Interactive Bihar district-level geo-spatial risk dashboard on Streamlit',
    ],
    techStack: ['Python', 'Jupyter', 'Streamlit', 'Differential Privacy', 'Geo-Analytics'],
    githubUrl: 'https://github.com/rawh00l/aadhaar-accessibility-inclusion-analytics',
    liveUrl: 'https://rahul7279-aadhaar-accessibility-inclusion-analytics-app-lxzvmf.streamlit.app/',
    liveLabel: 'Launch Streamlit App',
    accentColor: '#4ade80',
    badgeText: 'LIVE ON STREAMLIT',
  },
  {
    reelNumber: '06',
    date: 'SEP 2025',
    title: 'Pathway AI Stream',
    tagline: 'Real-Time Streaming & LLM Analytics Engine (Hackathon Round 2)',
    genre: 'STREAMING DATA / HACKATHON',
    narrative:
      'Built for the Pathway Hackathon where it qualified for Round 2. Eliminates heavy Kafka/Spark clusters by unifying batch and live data streams with sub-second LLM inference.',
    architecture: [
      'Reactive streaming pipelines without micro-batching latency',
      'Unified Python codebase handling live CSV/JSON/API streams',
      'Integrated LLM/ML inference on live incoming events',
    ],
    techStack: ['Python', 'Pathway SDK', 'Real-Time Pipelines', 'LLM Inference'],
    githubUrl: 'https://github.com/rawh00l/pathway-hackathon-project',
    accentColor: '#f5b942',
    badgeText: 'ROUND 2 QUALIFIER',
  },
  {
    reelNumber: '07',
    date: 'AUG 2026',
    title: 'AirQR',
    tagline: 'Air-Gapped Optical File Transfer via Animated QR Streams',
    genre: 'ANDROID KOTLIN / OPTICAL PROTOCOL',
    narrative:
      'Transfers files across completely air-gapped devices without Wi-Fi, Bluetooth, or cables—streaming chunked binary payloads through synchronized optical QR frames between Web and Kotlin Android.',
    architecture: [
      'Custom framing protocol (protocol.js) encoding binary chunks into QR streams',
      'Dual-mode Web Sender/Receiver powered by qrcode & jsqr',
      'Native Kotlin Android companion app for camera-based optical decoding',
    ],
    techStack: ['Kotlin', 'Android', 'JavaScript', 'qrcode', 'jsqr'],
    githubUrl: 'https://github.com/rawh00l/AirQR',
    accentColor: '#fb923c',
    badgeText: 'AIR-GAPPED PROTOCOL',
  },
  {
    reelNumber: '08',
    date: 'MAY 2026',
    title: 'TaskFlow',
    tagline: 'Security-First Glassmorphism Weekly Productivity Suite',
    genre: 'FULL-STACK / PRODUCTIVITY',
    narrative:
      'A full-stack personal & executive productivity workstation combining Glassmorphism aesthetics with hardened PHP authentication, CSRF protection, and automated SMTP recovery.',
    architecture: [
      'Day-by-day intelligent weekly planner with auto-recurring habits',
      'Hardened PHP 8 + MySQL backend with CSRF tokens, password hashing & .env secrets',
      'Executive Admin Control Center & PHPMailer SMTP automation',
    ],
    techStack: ['PHP 8', 'MySQL', 'PHPMailer', 'Vanilla JS', 'Glassmorphism'],
    githubUrl: 'https://github.com/rawh00l/TaskFlow',
    liveUrl: 'https://rahul-myproject.lovestoblog.com/my_project/index.php',
    liveLabel: 'Open Live Suite',
    accentColor: '#c084fc',
    badgeText: 'LIVE FULL-STACK',
  },
  {
    reelNumber: '09',
    date: 'APR–MAY 2026',
    title: 'SkillCheck Portal',
    tagline: 'Anti-Cheat Client-Side Assessment & Percentile Engine',
    genre: 'EDTECH / WEB APP',
    narrative:
      'A zero-backend glassmorphism quiz and skill evaluation portal enforcing exam discipline via browser visibility monitoring and rule-based performance diagnostics.',
    architecture: [
      'DOM Visibility API anti-cheating monitor auto-submits after 3 tab switches',
      'Offline localStorage persistence for history, progress & warning logs',
      'Rule-based subject diagnostics (Deep Study vs. Revision) + keyboard navigation',
    ],
    techStack: ['Vanilla JS', 'HTML5', 'CSS3 Glassmorphism', 'Visibility API'],
    githubUrl: 'https://github.com/rawh00l/SkillCheck-Portal',
    liveUrl: 'https://quizeswize.netlify.app/',
    liveLabel: 'Open Live Quiz',
    accentColor: '#38bdf8',
    badgeText: 'LIVE ON NETLIFY',
  },
  {
    reelNumber: '10',
    date: 'AUG 2025',
    title: 'Fake News Detector (Image + Text)',
    tagline: '2-Step Multimodal AI Fact-Checking Agent',
    genre: 'AI / MISINFORMATION DEFENSE',
    narrative:
      'A multi-modal verification pipeline that inspects both claims and accompanying images to detect out-of-context manipulation and fact-check news across URLs, local files, and raw text.',
    architecture: [
      'Step 1 Vision Agent generates unbiased forensic image descriptions',
      'Step 2 Fact-Checking Agent cross-references Google Search via Google ADK',
      'Supports news URL scraping (BeautifulSoup), direct image URLs, and uploads',
    ],
    techStack: ['Python', 'Gemini 1.5 Pro/Flash', 'Google ADK', 'Pillow', 'BeautifulSoup'],
    githubUrl: 'https://github.com/rawh00l/Fake-NewsDetecter-Image-Text-',
    accentColor: '#5ce1e6',
    badgeText: 'MULTIMODAL AI',
  },
];

export const TECHNICAL_ARSENAL = [
  {
    group: 'Data Science & AI',
    items: ['Python', 'R (Statistical Computing)', 'Pandas & NumPy', 'Jupyter', 'Pathway SDK', 'Gemini / ADK', 'MobileFaceNet', 'Differential Privacy'],
  },
  {
    group: 'Full-Stack & Web',
    items: ['JavaScript / TypeScript', 'React & Three.js', 'FastAPI', 'PHP 8', 'PostgreSQL', 'MySQL', 'Streamlit', 'HTML5 / CSS3'],
  },
  {
    group: 'Desktop, Mobile & Systems',
    items: ['Kotlin (Jetpack Compose)', 'Android VpnService & ML Kit', 'PyQt6', 'Windows Defender API', 'C# / .NET', 'Chrome MV3 Extensions', 'Docker'],
  },
  {
    group: 'Core Foundations',
    items: ['C', 'Java', 'Data Structures & Algorithms', 'NIMCET Quant & Reasoning', 'Git & GitHub Actions'],
  },
];

export const PORTFOLIO_BENCHMARKS: PortfolioBenchmark[] = [
  {
    name: 'Bruno Simon',
    url: 'https://bruno-simon.com',
    visualSignature: 'Gamified 3D miniature desk world where visitors drive a truck to explore projects.',
    transitionTechnique: '2D loader drops straight into real-time Cannon.js physics + 3D world.',
    coreStack: 'Three.js, Cannon.js, Custom Shaders',
    lessonAdopted: 'Tangible 3D spatial exploration & interactive vehicles (adapted into WWII squadron).',
  },
  {
    name: 'Jesper Landberg',
    url: 'https://awwwards.com',
    visualSignature: 'Atmospheric, film-grade scroll-driven storytelling with dramatic lighting.',
    transitionTechnique: 'Camera choreography & spatial depth reacting directly to scroll physics.',
    coreStack: 'WebGL, Three.js, GSAP',
    lessonAdopted: 'Theater projector beams, subtle audio mood, and scroll-locked camera paths.',
  },
  {
    name: 'Guillaume Colombel',
    url: 'https://awwwards.com',
    visualSignature: 'Minimalist luxury UI balanced against fluid WebGL geometry.',
    transitionTechnique: 'Ultra-smooth 60fps shader & geometry morphing synced to pointer motion.',
    coreStack: 'Three.js, Custom GLSL, JS',
    lessonAdopted: 'High contrast cinema typography kept razor-sharp above moving 3D space.',
  },
  {
    name: 'Bruno Arizio',
    url: 'https://brunoarizio.com',
    visualSignature: 'Editorial lookbook feel with depth-of-field layering across project cards.',
    transitionTechnique: '2D typography and thumbnails warp & pull back into 3D z-layers on scroll.',
    coreStack: 'WebGL, Three.js, GSAP, Lenis',
    lessonAdopted: '2D Blueprint Title Card peeling smoothly into 3D extruded projection space.',
  },
  {
    name: 'Pacôme Pertant',
    url: 'https://awwwards.com',
    visualSignature: 'Brutalist cinema typography fused with sci-fi spatial HUD transitions.',
    transitionTechnique: 'Precision mathematical easing between DOM-to-WebGL spatial states.',
    coreStack: 'WebGL, GSAP, Spatial UI',
    lessonAdopted: 'Film timecode HUD, chapter scrubber, and crisp spatial framing.',
  },
];
