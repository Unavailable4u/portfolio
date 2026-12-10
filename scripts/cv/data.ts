/**
 * Loads the site's data files, the single source of truth for every CV, and
 * adds a few small selectors. Nothing here rewrites content.
 */
import { profile } from "../../src/data/profile.ts";
import { experience } from "../../src/data/experience.ts";
import { education } from "../../src/data/education.ts";
import { projects } from "../../src/data/projects.ts";
import { skills } from "../../src/data/skills.ts";
import { honors } from "../../src/data/honors.ts";
import { certifications } from "../../src/data/certifications.ts";
import { research } from "../../src/data/research.ts";
import type { CertificationItem, ProjectItem, ProjectLink } from "../../src/types/index.ts";

export const cv = { profile, experience, education, projects, skills, honors, certifications, research };
export type CvData = typeof cv;

/** https://www.example.com/path/ -> example.com/path */
export function displayUrl(url: string): string {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

export function project(id: string): ProjectItem {
  const found = projects.find((p) => p.id === id);
  if (!found) throw new Error(`Project "${id}" not found in src/data/projects.ts`);
  return found;
}

/** Site-relative paths (such as /projects/x/demo.mp4) become full URLs so the CV links work from a PDF. */
export function absoluteUrl(url: string): string {
  if (/^(https?:|mailto:)/i.test(url)) return url;
  return `${profile.siteUrl.replace(/\/+$/, "")}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** Where a reader can check a credential: the issuer's verify page, else the certificate image hosted on the site. */
export function certificateUrl(c: CertificationItem): string | undefined {
  return c.verifyUrl ?? (c.image ? absoluteUrl(c.image) : undefined);
}

/** Every link a reader can open to check a project. The mailto "request access" link is left out. */
export function proofLinks(p: ProjectItem): ProjectLink[] {
  return (p.links ?? []).filter((l) => l.kind !== "mail").map((l) => ({ ...l, url: absoluteUrl(l.url) }));
}

/** The text shown for a link in print: the address when it is short, otherwise just the label. */
export function linkShown(l: { label: string; url: string }): { label: string; shown?: string } {
  const shown = displayUrl(l.url);
  return shown.length <= 44 ? { label: l.label, shown } : { label: l.label };
}

/** One line saying what a project is, for compact CV lists. */
export function taglineOf(p: ProjectItem): string {
  return p.tagline ?? p.summary;
}

/** A stat's value, looked up by project and label so the CV numbers always match the site. */
export function projectStat(id: string, label: string): string {
  const found = project(id).stats?.find((s) => s.label === label);
  if (!found) throw new Error(`Stat "${label}" not found on project "${id}"`);
  return found.value;
}

export function githubLinks(p: ProjectItem): ProjectLink[] {
  return (p.links ?? []).filter((l) => l.kind === "github");
}

export function statusLabel(status: ProjectItem["status"]): string | undefined {
  switch (status) {
    case "active":
      return "active";
    case "research":
      return "research";
    case "in-progress":
      return "in progress";
    case "completed":
      return "completed";
    default:
      return undefined;
  }
}

/** Contact details shared by every template. The phone is intentionally CV-only. */
export function contactDetails(p: typeof profile) {
  return {
    location: p.location,
    phone: p.phone,
    email: { text: p.email, url: `mailto:${p.email}` },
    linkedin: { text: displayUrl(p.linkedin), url: p.linkedin },
    github: { text: displayUrl(p.github), url: p.github },
    site: { text: displayUrl(p.siteUrl), url: p.siteUrl },
  };
}

export const metaKeywords = [
  "Electronics and Telecommunication Engineering",
  "RUET",
  "AI systems",
  "multi-agent systems",
  "LLM agents",
  "machine learning",
  "Python",
  "FastAPI",
  "React",
].join(", ");

/** Four headline numbers from the project data, shared by the CVs that show them. */
export function keyNumbers(): Array<{ value: string; label: string }> {
  const compact = (v: string) => v.replace(/\s*\/\s*/, "/");
  return [
    { value: projectStat("minime", "agent modules"), label: "agent modules, MiniMe" },
    { value: projectStat("minime", "tests"), label: "tests, MiniMe" },
    { value: projectStat("fbebc", "admission gates"), label: "admission gates, FBEBC" },
    { value: compact(projectStat("spherex-blink", "known-asteroid frames found")), label: "asteroid frames found, SPHEREx" },
  ];
}
