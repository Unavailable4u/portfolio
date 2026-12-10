import type { ProjectItem } from "../types";

// To add media to a project, drop files under public/projects/<id>/ and fill in `media`:
//   media: { thumbnail: "/projects/minime/thumb.webp", hoverImage: "/projects/minime/alt.webp",
//            screenshots: ["/projects/minime/1.webp"], video: "https://youtu.be/XXXX" }
// Cards without media render as clean text cards.

export const projects: ProjectItem[] = [
  {
    id: "minime",
    title: "MiniMe",
    summary:
      "A multi-agent AI workspace that guides a student project from idea to launch across six stages (Notebooks, Research, Plan, Build, Test and Growth), with shared memory and one chat running through every stage.",
    tagline: "Multi-agent AI workspace taking a project from idea to launch",
    stack: "Python, FastAPI, Next.js / React, PostgreSQL (Supabase), Redis & Vector DB (Upstash)",
    featured: true,
    status: "active",
    stats: [
      { value: "70+", label: "agent modules" },
      { value: "600+", label: "commits" },
      { value: "6,000+", label: "tests" },
      { value: "190+", label: "API routes" },
    ],
    bullets: [
      "Backend of 70+ specialist agent modules on FastAPI, driven by a tiered execution orchestrator that classifies each task by complexity before dispatching it.",
      "Six stages in one product (Notebooks, Research, Plan, Build, Test and Growth) with a three-tier memory model and a semantic knowledge graph that detects backlinks and clusters node embeddings.",
      "Software-generation pipeline that mimics a team: planning, parallel code generation, dependency mapping, multi-reviewer consolidation, automated fixing and sandboxed test runs.",
      "Next.js frontend with a code editor, live preview and terminal, plus a local daemon that runs commands only inside a folder the user approves.",
      "Multi-provider LLM fallback (Groq, Cerebras, GitHub Models, Cloudflare Workers AI) with retries, usage logging and quota-aware scheduling.",
    ],
    tags: ["Python", "FastAPI", "Next.js", "PostgreSQL", "Redis", "LLM agents"],
    links: [
      { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/MiniMe" },
      { kind: "video", label: "Chat tab film", url: "https://youtu.be/4fNrtf8CX_o" },
      {
        kind: "mail",
        label: "Request demo access",
        url: "mailto:sayadssb@gmail.com?subject=MiniMe%20demo%20access",
      },
    ],
    media: {
      thumbnail: "/projects/minime/logo.svg",
      thumbnailFit: "contain",
      video: "https://youtu.be/4fNrtf8CX_o",
      screenshots: [
        "/projects/minime/landing.webp",
        "/projects/minime/login.webp",
        "/projects/minime/chat.webp",
        "/projects/minime/research.webp",
        "/projects/minime/plan.webp",
      ],
    },
  },
  {
    id: "fbebc",
    title: "FBEBC: Governing LLM-Driven Code Evolution",
    summary:
      "Research on letting an LLM improve code safely: an untrusted proposer suggests edits, a trusted evaluator scores them, and six admission gates keep a self-modifying agent from tampering with its own score.",
    tagline: "Keeping a self-modifying code agent from tampering with its own score",
    stack: "Python, Docker, SQLite, Groq API",
    category: "research",
    status: "research",
    statusNote: "Preprint in draft",
    stats: [
      { value: "6", label: "admission gates" },
      { value: "194", label: "tests" },
      { value: "k = 3", label: "elite band" },
    ],
    bullets: [
      "Six-gate admission pipeline: byte-identical immutable regions, bounded SEARCH/REPLACE edits, contract checks, an AST capability filter and a frozen edit-distance metric.",
      "Docker sandbox verified on real hardware for network isolation, a read-only root filesystem, PID and memory limits, and a host-side defence against score smuggling.",
      "Hash-chained provenance ledger and a pre-registered experiment that compares single-winner hill-climbing with an elite band on circle packing.",
      "Preprint in draft, with every deviation from the original design disclosed in the repo.",
    ],
    tags: ["Python", "Docker", "LLM", "AI safety", "Research"],
    links: [{ kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/fbebc-research" }],
  },
  {
    id: "medsophia",
    title: "MedSophia Maa42 & MaterniBot",
    summary:
      "AI-assisted care for pregnancy and the 42-day postpartum recovery: a care-circle app for mothers, partners and clinicians, plus MaterniBot, an ESP32 voice-and-vision companion device.",
    tagline: "AI-assisted pregnancy and postpartum care: app plus ESP32 companion device",
    stack: "React 19, Firebase, Express, Groq · FastAPI, OpenAI, ESP32",
    featured: true,
    status: "in-progress",
    team: "MedSophia Maa42 team",
    bullets: [
      "Built for safer care between hospital visits: it helps mothers track symptoms, recognise danger signs and know when to seek human medical support. It does not diagnose.",
      "App covers pregnancy-week tracking, a kick counter, mood and breathing tools, SOS, and a care circle with partner sync and clinical oversight.",
      "Stage-aware AI assistant that adapts its guidance to the user's pregnancy week or postpartum day, with safe fallback replies when the model is unavailable.",
      "MaterniBot, the ESP32 companion, talks, listens and scans through a FastAPI backend (speech-to-text and text-to-speech, camera scanning, sensor ingestion, scheduled reminders and a safety layer) that can be tested on a laptop before the hardware arrives.",
    ],
    tags: ["React", "Firebase", "FastAPI", "ESP32", "Healthcare AI"],
    links: [
      { kind: "live", label: "Website", url: "https://maa42.com" },
      { kind: "github", label: "Website source", url: "https://github.com/Unavailable4u/maa42" },
      { kind: "github", label: "App", url: "https://github.com/shaikh-dotcom/Maa42" },
      { kind: "github", label: "MaterniBot backend", url: "https://github.com/shaikh-dotcom/maternibot" },
      { kind: "video", label: "Watch demo", url: "/projects/medsophia/demo.mp4" },
    ],
    media: {
      thumbnail: "/projects/medsophia/thumb.webp",
      video: "/projects/medsophia/demo.mp4",
    },
  },
  {
    id: "focusos",
    title: "FocusOS",
    summary:
      "A local-first desktop productivity suite that keeps focus sessions, tasks, budgeting, a code-capable journal and analytics in one place, with all data stored on the user's own machine.",
    tagline: "Local-first desktop suite: focus, tasks, budget, journal and analytics",
    stack: "Python, Flet (Flutter-based desktop UI), SQLite",
    status: "active",
    bullets: [
      "Combines a Pomodoro timer, an Eisenhower-matrix task manager, an expense and budget tracker, a journal and a live analytics dashboard, all stored locally in SQLite.",
      "Task-linked focus sessions, streak-based gamification with achievement badges, and chart-based analytics (hourly bars, radial clocks, heatmaps) from local data.",
      "Command palette, a journal with a code runner, glass-morphism theming with custom wallpapers, and full backup and restore.",
    ],
    tags: ["Python", "Flet", "Desktop App"],
    links: [{ kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/FocusOS" }],
    media: {
      thumbnail: "/projects/focusos/dashboard.webp",
      hoverImage: "/projects/focusos/expenses.webp",
      screenshots: [
        "/projects/focusos/dashboard.webp",
        "/projects/focusos/pomodoro.webp",
        "/projects/focusos/tasks.webp",
        "/projects/focusos/expenses.webp",
        "/projects/focusos/journal.webp",
      ],
    },
  },
  {
    id: "spherex-blink",
    title: "SPHEREx Blink",
    summary:
      "A browser blink comparator for NASA SPHEREx images: it flickers between observations of the same patch of sky to reveal moving objects such as asteroids. Made for the NASA Space Apps 2026 challenge Planet X and SPHEREx.",
    tagline: "Blink comparator that reveals moving objects in NASA SPHEREx sky images",
    stack: "Python, astropy, astroquery, JavaScript",
    status: "completed",
    team: "Next Inc. team",
    stats: [
      { value: "20", label: "real sky fields" },
      { value: "219", label: "frames" },
      { value: "148 / 150", label: "known-asteroid frames found" },
    ],
    bullets: [
      "Live viewer that blinks between SPHEREx epochs of the same field, with spectral bands, a solar-system context view and a Planet X tab.",
      "Data pipeline queries NASA/IPAC IRSA for SPHEREx observations around a sky position, groups them into epochs and bandpasses, and downloads FITS cutouts.",
      "Across the 16 asteroid fields, the known object is found in 148 of 150 frames.",
    ],
    tags: ["Python", "astropy", "Astronomy", "NASA Space Apps"],
    links: [
      { kind: "live", label: "Live app", url: "https://spherex-blink-web.vercel.app/" },
      { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/spherex-blink" },
      { kind: "docs", label: "Case study", url: "https://www.wearenext.tech/project.html?p=spherex-blink" },
    ],
    media: {
      thumbnail: "/projects/spherex-blink/cover.webp",
      screenshots: [
        "/projects/spherex-blink/cover.webp",
        "/projects/spherex-blink/astraea-d3-epochs.webp",
        "/projects/spherex-blink/astraea-d6-epochs.webp",
      ],
    },
  },
  {
    id: "minilocker",
    title: "MiniLocker",
    summary:
      "A sandbox for AI agents that keeps what they can break small, visible and provable, with a Blast Radius report measured from a tamper-evident ledger. Made for the Vultr Agent Rush hackathon.",
    tagline: "Sandbox that keeps an AI agent's blast radius small, visible and provable",
    stack: "Python, FastAPI, Docker, Chromium sandbox, React",
    featured: true,
    status: "completed",
    team: "Next Inc. team",
    stats: [{ value: "9", label: "Blast Radius dimensions" }],
    bullets: [
      "Every task runs in a fresh hardened Docker container with no network route, a read-only root filesystem and capped memory, processes and CPU; the only way out is an allowlisting egress proxy.",
      "Hash-chained ledger of every action, and a Blast Radius report across nine dimensions, with an Attack Lab that runs scripted attacks against the real sandbox.",
      "Policy engine with strict and observe profiles, decoy credentials, a credential broker that keeps real tokens out of the sandbox, and snapshots with rewind.",
      "Demo film for the Vultr Agent Rush hackathon (Challenge 1, Blast Radius Zero), written as code with Remotion.",
    ],
    tags: ["Python", "Docker", "AI safety", "Sandboxing"],
    links: [
      { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/draft" },
      { kind: "video", label: "Watch film", url: "https://youtu.be/q5bYqguilGs" },
      { kind: "github", label: "Submission", url: "https://github.com/shaikh-dotcom/MiniLocker" },
      { kind: "github", label: "Film source", url: "https://github.com/Unavailable4u/minilocker-film" },
      { kind: "docs", label: "Case study", url: "https://www.wearenext.tech/project.html?p=minilocker" },
    ],
    media: {
      thumbnail: "/projects/minilocker/cover.webp",
      video: "https://youtu.be/q5bYqguilGs",
    },
  },
  {
    id: "next-inc-immersive",
    title: "Next Inc. Immersive",
    summary: "An immersive 3D version of the Next Inc. website that pushes high-graphics animation in the browser.",
    tagline: "Immersive 3D version of the Next Inc. website, rendered live in the browser",
    stack: "React 19, Vite, Three.js (react-three-fiber), tsParticles, Tailwind",
    status: "in-progress",
    team: "Next Inc. team",
    bullets: [
      "A 3D showcase of the company's engineering stack, rendered live in the browser with Three.js and particle effects.",
    ],
    tags: ["React", "Three.js", "WebGL"],
    links: [
      { kind: "live", label: "Live site", url: "https://next-in-c.onrender.com/" },
      { kind: "github", label: "GitHub", url: "https://github.com/shaikh-dotcom/Next-In-C" },
      { kind: "docs", label: "Case study", url: "https://www.wearenext.tech/project.html?p=next-inc-immersive" },
    ],
    media: {
      thumbnail: "/projects/next-inc-immersive/cover.webp",
    },
  },
  {
    id: "next-inc-website",
    title: "Next Inc. Website",
    summary: "The Next Inc. company website: work, films, studio, careers and project case studies, in plain HTML, CSS and JavaScript.",
    tagline: "Next Inc. company site: work, films, studio, careers and case studies",
    stack: "HTML, CSS, JavaScript (no build step)",
    status: "active",
    team: "Next Inc. team",
    bullets: [
      "Static site with a data-driven projects page, a films page that embeds the company's YouTube films, and per-project case studies.",
    ],
    tags: ["HTML", "CSS", "JavaScript"],
    links: [
      { kind: "live", label: "Live site", url: "https://www.wearenext.tech" },
      { kind: "github", label: "GitHub", url: "https://github.com/akmariblabibruet-pixel/nextinc" },
    ],
    media: {
      thumbnail: "/projects/next-inc-website/cover.webp",
    },
  },
  {
    id: "toolforge",
    title: "ToolForge",
    summary: "An MCP server that lets an AI agent build, verify and reuse its own tools, safely, by running every new tool through a gated pipeline inside a sandbox.",
    tagline: "MCP server where an AI agent builds, verifies and reuses its own tools",
    stack: "Python, MCP, SQLite, MiniLocker sandbox",
    status: "in-progress",
    note: "Work in progress. It uses MiniLocker as its sandbox.",
    bullets: [
      "Agents submit a tool package or ask the server to build one from a goal; a seven-gate pipeline (static checks, build, self-tests, schema fuzzing, an independent challenger, containment probing, approval) decides whether it is published.",
      "Tools run only inside a fresh MiniLocker sandbox with exactly the permissions their manifest declares, and are versioned, searchable and repaired through the same gates.",
    ],
    tags: ["Python", "MCP", "AI agents", "AI safety"],
    links: [{ kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/toolforge" }],
    media: {
      thumbnail: "/projects/toolforge/thumb.webp",
    },
  },
  {
    id: "nancy",
    title: "Nancy",
    summary:
      "Open tooling for following mental and biometric privacy cases from first report to a recorded remedy, with a tamper-evident record of what was ordered, claimed and checked.",
    tagline: "Rust tooling that tracks privacy cases to a remedy with a tamper-evident record",
    stack: "Rust",
    status: "in-progress",
    statusNote: "Pre-alpha",
    note: "Pre-alpha, built on synthetic data and public records only. It has not had an independent security review and is not ready for real reports.",
    bullets: [
      "Tamper-evident ledger that detects changed, deleted and reordered entries, with receipts and anchors for entries cut off the end.",
      "Case taxonomy of 10 axes and 66 terms, a case lifecycle that refuses illegal steps, and a promotion gate that blocks risky records without a second approver.",
      "Aggregate counts with small-cell suppression and a differencing check, an OECD export of public cases, and a regime map that is marked draft until a lawyer reviews each row.",
      "A one-command demo (`make demo`) runs 12 checks and ends with a PASS line, and the threat model, red lines and operations manual are written alongside the code.",
    ],
    tags: ["Rust", "Privacy", "Security", "Open source"],
    links: [{ kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/nancy" }],
    media: {
      thumbnail: "/projects/nancy/thumb.webp",
    },
  },
  {
    id: "films",
    title: "Code-driven films",
    summary: "Deterministic motion films written as code with Remotion: the MiniMe promo, the MiniLocker demo and the Next Inc. company reel.",
    tagline: "Motion films written as code with Remotion",
    stack: "Remotion, React, TypeScript, ffmpeg",
    status: "active",
    stats: [
      { value: "3", label: "films" },
      { value: "62 s", label: "MiniMe promo, 1080p30" },
    ],
    bullets: [
      "MiniMe Chat-tab promo: 1920x1080 at 30 fps, 1,860 frames, every pixel React, SVG or CSS animated from the frame number, with generated sound effects and a loudness pass.",
      "MiniLocker demo film for the Vultr Agent Rush hackathon, built the same way.",
      "Next Inc. company reel: a 3D desk-and-books scene built in numbered patches, still in progress.",
    ],
    tags: ["Remotion", "React", "TypeScript", "Motion design"],
    links: [
      { kind: "video", label: "MiniMe film", url: "https://youtu.be/4fNrtf8CX_o" },
      { kind: "github", label: "MiniMe promo source", url: "https://github.com/Unavailable4u/minime-promo" },
      { kind: "github", label: "MiniLocker film source", url: "https://github.com/Unavailable4u/minilocker-film" },
      { kind: "github", label: "Next Inc. reel source", url: "https://github.com/Unavailable4u/nextinc-reel" },
    ],
    media: {
      thumbnail: "/projects/films/thumb.webp",
    },
  },
  {
    id: "dashman-escape",
    title: "Dashman Escape",
    summary: "A stickman survival and fighting game that runs in the browser, on phones and offline, with a native C++ original.",
    stack: "JavaScript (no build step), HTML canvas, C++",
    status: "completed",
    bullets: [
      "Campaign of 12 hand-built levels in three worlds with star ratings and a boss fight, plus an endless mode with rising difficulty and a classic mode that mirrors the original rules.",
      "Three-hit combos, dash strikes, perfect dodges, a rage meter and several enemy types, with keyboard, mouse, touch and gamepad controls.",
      "Pure deterministic simulation with Node tests, installable as an offline PWA, deployed on GitHub Pages.",
    ],
    tags: ["JavaScript", "Game dev", "PWA", "C++"],
    links: [
      { kind: "live", label: "Play in browser", url: "https://unavailable4u.github.io/DashmanEscape/" },
      { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/DashmanEscape" },
    ],
    media: {
      thumbnail: "/projects/dashman-escape/thumb.webp",
    },
  },
  {
    id: "sever",
    title: "Sever",
    summary: "A cinematic, story-driven 3D game saga about a man who wants to be left alone, in a world that will not leave him alone.",
    stack: "Unity (URP), C#, Blender",
    status: "in-progress",
    statusNote: "Pre-production",
    note: "Hobby, non-commercial project. Some art and test assets are AI-assisted and logged with their sources.",
    bullets: [
      "Story drafted for the first chapter, with a numbered chapter scheme (Sever: 0.E is the first chapter on Earth).",
      "Playable alley prototype in Unity: the snatch, the bump, a fight with the thief and the messenger's warning, built beat by beat from a task list.",
    ],
    tags: ["Unity", "C#", "Game dev", "Blender"],
    // The repo is ApexSingularity1 (the game's earlier working title). Its README says it is private but GitHub shows it public.
    // Add { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/ApexSingularity1" } here if you want it linked.
    media: {
      thumbnail: "/projects/sever/thumb.webp",
    },
  },
  {
    id: "credit-scoring",
    title: "Credit Scoring Model",
    summary: "Predicts loan default risk by comparing three classifiers.",
    tagline: "Loan default risk, comparing Logistic Regression, Decision Tree and Random Forest",
    stack: "Python, scikit-learn, Jupyter Notebook",
    status: "completed",
    bullets: [
      "Trained and compared Logistic Regression, Decision Tree and Random Forest classifiers as CodeAlpha ML Internship Task 1.",
    ],
    tags: ["Python", "scikit-learn", "ML"],
    links: [
      { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/CodeAlpha_CreditScoringModel" },
      { kind: "video", label: "Watch demo", url: "/projects/credit-scoring/demo.mp4" },
    ],
    media: {
      thumbnail: "/projects/credit-scoring/roc.webp",
      screenshots: [
        "/projects/credit-scoring/correlation.webp",
        "/projects/credit-scoring/smote-conclusion.webp",
        "/projects/credit-scoring/feature-importance.webp",
        "/projects/credit-scoring/roc.webp",
      ],
      video: "/projects/credit-scoring/demo.mp4",
    },
  },
  {
    id: "handwriting",
    title: "Handwritten Character Recognition",
    summary: "A deep learning image classification pipeline for handwritten characters.",
    tagline: "Deep learning pipeline that classifies handwritten characters",
    stack: "Python, Deep Learning, Jupyter Notebook",
    status: "completed",
    bullets: ["Built an image classification pipeline for handwritten characters as part of the CodeAlpha ML Internship."],
    tags: ["Python", "Deep Learning"],
    links: [
      {
        kind: "github",
        label: "GitHub",
        url: "https://github.com/Unavailable4u/CodeAlpha_HandwrittenCharacterRecognition",
      },
      { kind: "video", label: "Watch demo", url: "/projects/handwriting/demo.mp4" },
    ],
    media: {
      thumbnail: "/projects/handwriting/predictions.webp",
      screenshots: [
        "/projects/handwriting/dataset.webp",
        "/projects/handwriting/training-curves.webp",
        "/projects/handwriting/predictions.webp",
        "/projects/handwriting/confidence.webp",
      ],
      video: "/projects/handwriting/demo.mp4",
    },
  },
  {
    id: "discord-uploader",
    title: "Discord Auto-Uploader",
    summary: "Batch-uploads whole folders of images and videos past Discord's 10-file limit.",
    tagline: "Batch-uploads whole folders past Discord's 10-file limit",
    stack: "Python",
    status: "completed",
    bullets: ["Automation tool that sends entire folders of images and videos in sequence to get around the 10-file upload limit."],
    tags: ["Python", "Automation"],
    links: [{ kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/discord-auto-uploader" }],
    media: {
      thumbnail: "/projects/discord-uploader/uploader-running.webp",
      screenshots: ["/projects/discord-uploader/uploader-running.webp"],
    },
  },
  {
    id: "meeting-loss",
    title: "Meeting Loss",
    summary:
      "A compute-matched study of whether an auxiliary middle-layer target, back-calculated from the label, lets a network reach the same accuracy in fewer steps and FLOPs.",
    tagline: "Can a middle-layer target reach the same accuracy in fewer steps?",
    stack: "Python, PyTorch",
    category: "research",
    status: "research",
    statusNote: "Studies 1–3 complete",
    stats: [{ value: "3", label: "pre-registered studies complete" }],
    bullets: [
      "Pre-registered experiments (prereg-v1 to prereg-v3) that compare against matched baselines at equal compute.",
      "Honest framing: it does not claim a new loss, because the target is the SDTP target applied at a middle layer.",
    ],
    tags: ["Python", "PyTorch", "Deep learning", "Research"],
    links: [{ kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/meeting-loss" }],
  },
  {
    id: "xai-startup-screening",
    title: "XAI Startup Screening and Capital Allocation",
    summary:
      "Can explainable AI improve startup screening and simulated capital allocation in emerging-market venture ecosystems? A Bangladesh pilot.",
    tagline: "Explainable AI for startup screening and capital allocation: a Bangladesh pilot",
    stack: "Python, scikit-learn, XGBoost, SHAP",
    category: "research",
    status: "research",
    statusNote: "Preprint on SSRN, pilot phase",
    bullets: [
      "Analysis pipeline with one script per step and tests that guard against data leakage.",
      "Raw data is not redistributed and founder-level personal data is never released. Results are not final.",
    ],
    tags: ["Python", "XAI", "SHAP", "Research"],
    links: [
      { kind: "github", label: "GitHub", url: "https://github.com/Unavailable4u/xai-startup-screening" },
      { kind: "paper", label: "Preprint on SSRN", url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7764839" },
    ],
  },
];
