import { education } from "../../data/education";
import { experience } from "../../data/experience";
import { profile } from "../../data/profile";
import { projects } from "../../data/projects";
import { research } from "../../data/research";
import type { ProjectItem, ProjectLink, ProjectStat, ProjectStatus, ResearchStatus } from "../../types";

// Facts (links, status, stats, dates, authors, skills, certificates) come from src/data/.
// This file only holds what is specific to the Ivory design: short card copy, photo paths,
// and small helpers that turn data into display text.

/* ── Navigation ─────────────────────────────────────────────────── */

export const navLinks = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "research", label: "Research" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];
export const navIds = navLinks.map((l) => l.id);

/* ── Photos ─────────────────────────────────────────────────────── */

export const photos = {
  portrait: "/ivory/portrait.webp",
  portraitAlt: "Black and white portrait of Sayad with arms crossed, wearing a striped shirt, tie and RUET lanyard",
  bus: "/ivory/bus.webp",
  busAlt: "Sayad standing in front of a weathered teal-and-white bus with faded Bangla lettering",
};

/* ── Helpers ────────────────────────────────────────────────────── */

/** Opens web links in a new tab, leaves mailto: and relative links alone. */
export function linkProps(url: string) {
  return /^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/** Splits prose into sentences without breaking on "Inc.," or "S.M.". Each result ends with a period. */
export function sentences(text: string): string[] {
  return text
    .split(/\.\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.endsWith(".") ? s : `${s}.`));
}

const numberWords = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
export const countWord = (n: number) => numberWords[n] ?? String(n);

/* ── About ──────────────────────────────────────────────────────── */

const summary = sentences(profile.summary);
/** The profile summary as two paragraphs: who I am, then teams and what I'm looking for. */
export const aboutParagraphs = [summary[0], summary.slice(1).join(" ")].filter(Boolean);

export const cofounded = experience.filter((e) => /co-founder/i.test(e.role)).length;

export const languagesLine = profile.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(" · ");

export const facts = [
  { icon: "pin", label: "Based in", value: profile.location },
  { icon: "cap", label: "Studying", value: `ETE at RUET, ${(education[0]?.dateRange ?? "").replace(/\s*–\s*/g, "–")}` },
  { icon: "team", label: "Teams", value: `${cofounded} co-founded` },
  { icon: "send", label: "Availability", value: profile.availability },
];

/* ── Services ───────────────────────────────────────────────────── */

export const services = [
  {
    icon: "agents",
    title: "Multi-agent systems",
    text: "Tiered orchestration, shared memory and multi-provider LLM fallback, shipped as real products rather than demos.",
    to: "#work",
  },
  {
    icon: "api",
    title: "Backend & APIs",
    text: "FastAPI services, PostgreSQL, Redis and vector stores, with Next.js front ends and sandboxed test runs.",
    to: "#work",
  },
  {
    icon: "wave",
    title: "ML & signal research",
    text: "Lightweight complex-domain networks, careful multi-seed evaluation, and honest reporting of where a model falls short.",
    to: "#research",
  },
  {
    icon: "chip",
    title: "Embedded & healthcare AI",
    text: "ESP32 voice-and-vision devices and safe-fallback assistants for maternal care, built for continuity, not diagnosis.",
    to: "#work",
  },
];

/* ── Projects ───────────────────────────────────────────────────── */

/** The three large cards, in order. Research projects (such as FBEBC) are never listed here. */
export const featuredIds = ["minime", "medsophia", "minilocker"];

const byId = (id: string) => projects.find((p) => p.id === id);
const listed = projects.filter((p) => p.category !== "research");

export const featuredProjects = featuredIds.map(byId).filter((p): p is ProjectItem => Boolean(p));
/** Every other project becomes a row under "More projects". */
export const otherProjects = listed.filter((p) => !featuredIds.includes(p.id));
/** Ongoing research that has no paper yet, shown in the Research section. */
export const ongoingResearch = projects.filter((p) => p.category === "research" && !research.some((r) => r.projectId === p.id));

/** Short copy written for this design. Anything missing here falls back to the data file. */
const copy: Record<string, { title?: string; blurb: string; stack?: string }> = {
  minime: {
    blurb: "Multi-agent AI workspace taking a student project from idea to launch across six stages.",
    stack: "Python · FastAPI · Next.js · PostgreSQL · Redis",
  },
  fbebc: {
    title: "FBEBC",
    blurb: "Governing LLM-driven code evolution: an untrusted proposer, a trusted evaluator, six admission gates.",
    stack: "Python · Docker · SQLite · Groq API",
  },
  medsophia: {
    title: "MedSophia Maa42",
    blurb: "Maternal care and 42-day postpartum recovery, from a care-circle app to an ESP32 companion device.",
    stack: "React 19 · Firebase · FastAPI · ESP32",
  },
  focusos: {
    blurb: "Desktop productivity suite",
    stack: "Python, Flet · Pomodoro, Eisenhower tasks, budget, journal",
  },
  "spherex-blink": {
    blurb: "Blink comparator for NASA SPHEREx images, built for NASA Space Apps 2026.",
    stack: "Python · astropy · JavaScript",
  },
  minilocker: {
    blurb: "Sandbox for AI agents with a tamper-evident ledger and a Blast Radius report.",
    stack: "Python · FastAPI · Docker · React",
  },
  "next-inc-immersive": {
    blurb: "Immersive 3D build of the Next Inc. website.",
    stack: "React 19 · Three.js · Vite · Tailwind",
  },
  "next-inc-website": {
    blurb: "The Next Inc. company site: work, films, studio and case studies.",
    stack: "HTML · CSS · JavaScript, no build step",
  },
  toolforge: {
    blurb: "MCP server where an agent builds, verifies and reuses its own tools, safely.",
    stack: "Python · MCP · SQLite · MiniLocker",
  },
  "credit-scoring": {
    blurb: "Loan default risk, 3 classifiers",
    stack: "Logistic Regression, Decision Tree, Random Forest",
  },
  handwriting: {
    title: "Handwriting Recognition",
    blurb: "Handwritten character classification",
    stack: "Deep learning, image classification pipeline",
  },
  "discord-uploader": { blurb: "Batch folder uploads past the 10-file limit" },
};

export const titleOf = (p: ProjectItem) => copy[p.id]?.title ?? p.title;
export const blurbOf = (p: ProjectItem) => copy[p.id]?.blurb ?? p.summary;
export const stackOf = (p: ProjectItem) => copy[p.id]?.stack ?? p.stack;

export const statusView: Record<ProjectStatus, { label: string; tone: "prog" | "done" | "" }> = {
  active: { label: "Active", tone: "prog" },
  research: { label: "Research", tone: "prog" },
  "in-progress": { label: "In progress", tone: "prog" },
  completed: { label: "Completed", tone: "done" },
};

/**
 * Projects with media use their real screenshot. The rest get one of the design's placeholder
 * illustrations, so add `media.thumbnail` in projects.ts to replace it.
 */
const placeholderFor: Record<string, string> = {
  medsophia: "phone-app",
  "spherex-blink": "sky",
};

export function projectImage(p: ProjectItem, kind: "card" | "row") {
  if (p.media?.thumbnail) {
    return { src: p.media.thumbnail, real: true, fit: p.media.thumbnailFit ?? "cover" };
  }
  const name = placeholderFor[p.id] ?? (kind === "card" ? "desktop" : "code");
  return { src: `/ivory/placeholders/${name}.svg`, real: false, fit: "cover" as const };
}

export const primaryLink = (p: ProjectItem): ProjectLink | undefined => p.links?.[0];
/** Every link after the first, so films, live sites and docs are reachable from the card. */
export const extraLinks = (p: ProjectItem): ProjectLink[] => p.links?.slice(1) ?? [];

/* ── Research ───────────────────────────────────────────────────── */

export const researchStatusLabel: Record<ResearchStatus, string> = {
  "under-review": "Under peer review",
  "preprint-draft": "Preprint in draft",
  preprint: "Preprint on SSRN",
  published: "Published",
};

/** Status line for an ongoing research project. Falls back to the preprint label. */
export const researchNoteOf = (p: ProjectItem) => p.statusNote ?? researchStatusLabel["preprint-draft"];

/* ── Skills ─────────────────────────────────────────────────────── */

export const skillTitles: Record<string, string> = {
  Core: "Daily drivers",
  "Working knowledge": "Comfortable with",
  "Familiar with": "Learning & exploring",
};

/** Everything one research card shows, whether it comes from a paper or from an ongoing research repository. */
export interface ResearchCard {
  id: string;
  kind: "paper" | "ongoing";
  /** Small line above the title: where the paper lives, or "Ongoing research". */
  eyebrow: string;
  status: string;
  title: string;
  authors?: string[];
  highlightAuthor?: string;
  affiliation?: string;
  /** Technology line for ongoing research, shown where papers show their authors. */
  stack?: string;
  summary: string[];
  /** Further points from the repository: how it works, what has been found. */
  highlights: string[];
  stats: ProjectStat[];
  keywords: string[];
  /** One line next to the buttons. */
  note: string;
  code?: ProjectLink;
  main?: { link: ProjectLink; cta: string };
}

/** Papers first (they have a venue and authors), then research that has no paper yet. Details come from the repositories. */
export const researchCards: ResearchCard[] = [
  ...research.map((paper): ResearchCard => {
    const repo = paper.projectId ? projects.find((p) => p.id === paper.projectId) : undefined;
    const mail = paper.links?.find((l) => l.kind === "mail");
    const paperLink = paper.links?.find((l) => l.kind === "paper");
    // Papers under review are shared by email; public preprints link straight to the paper.
    const main = mail
      ? { link: mail, cta: "Request manuscript" }
      : paperLink
        ? { link: paperLink, cta: paperLink.label }
        : undefined;
    return {
      id: paper.id,
      kind: "paper",
      eyebrow: paper.venue ?? "Research paper",
      status: researchStatusLabel[paper.status],
      title: paper.title,
      authors: paper.authors,
      highlightAuthor: paper.highlightAuthor,
      affiliation: paper.affiliation,
      summary: sentences(paper.summary),
      highlights: repo?.bullets ?? [],
      stats: paper.stats.length > 0 ? paper.stats : (repo?.stats ?? []),
      keywords: paper.keywords,
      note: mail ? "Manuscript available on request while under review." : paper.statusNote,
      code: paper.links?.find((l) => l.kind === "github"),
      main,
    };
  }),
  ...ongoingResearch.map((item): ResearchCard => {
    const repo = item.links?.find((l) => l.kind === "github") ?? item.links?.[0];
    return {
      id: item.id,
      kind: "ongoing",
      eyebrow: "Ongoing research",
      status: researchNoteOf(item),
      title: titleOf(item),
      stack: item.stack,
      summary: sentences(item.summary),
      highlights: item.bullets,
      stats: item.stats ?? [],
      keywords: item.tags.filter((t) => t !== "Research"),
      note: "Open repository with the plan, decisions and results.",
      main: repo ? { link: repo, cta: "View repository" } : undefined,
    };
  }),
];
