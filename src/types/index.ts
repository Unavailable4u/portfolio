export interface LinkItem {
  label: string;
  url: string;
}

export interface LanguageItem {
  name: string;
  level: string;
}

export interface Profile {
  name: string;
  /** Short display name used in the nav, tab titles and the command palette. */
  shortName: string;
  /** One-line positioning statement shown under the name. */
  headline: string;
  /** Short role line used in meta tags and downloadable CVs. */
  title: string;
  location: string;
  email: string;
  /** Used only in the downloadable CVs. It is never rendered on the website. */
  phone?: string;
  github: string;
  linkedin: string;
  siteUrl: string;
  availability: string;
  summary: string;
  /** One or two sentences on what is happening right now. */
  now: string;
  languages: LanguageItem[];
  /** Public olympiad profiles. */
  profiles: LinkItem[];
}

export interface ExperienceItem {
  role: string;
  org: string;
  orgUrl?: string;
  location: string;
  dateRange: string;
  current?: boolean;
  bullets: string[];
  /** Extra proof links (certificate, project, public page) shown in the CVs. */
  links?: LinkItem[];
}

export type ProjectLinkKind = "github" | "live" | "docs" | "video" | "paper" | "mail";

export interface ProjectLink {
  kind: ProjectLinkKind;
  label: string;
  url: string;
}

export interface ProjectMedia {
  /** Image shown on the card, e.g. /projects/minime/thumb.webp */
  thumbnail?: string;
  /** How the thumbnail fills the card. Use "contain" for logos and SVGs so they are not cropped. */
  thumbnailFit?: "cover" | "contain";
  /** Alternate image the card crossfades to on hover. */
  hoverImage?: string;
  /** Extra screenshots shown in the project modal gallery. */
  screenshots?: string[];
  /** YouTube link (watch, youtu.be or embed) or a path to a self-hosted .mp4/.webm. */
  video?: string;
}

export type ProjectStatus = "active" | "research" | "in-progress" | "completed";

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  /** One line shown on the card. */
  summary: string;
  stack: string;
  bullets: string[];
  tags: string[];
  featured?: boolean;
  /** Research projects are listed in the Research section instead of the project grid. */
  category?: "research";
  status?: ProjectStatus;
  /** Short status line for ongoing research, e.g. "Preprint in draft". */
  statusNote?: string;
  stats?: ProjectStat[];
  /** A caveat worth knowing about the project itself (maturity, data, limits). Not for saying who built what. */
  note?: string;
  /** Short team label shown quietly beside the status, e.g. "Next Inc. team". Keep it to a few words. */
  team?: string;
  /** One line, about 90 characters at most, used where the CVs list a project compactly. Falls back to `summary`. */
  tagline?: string;
  links?: ProjectLink[];
  media?: ProjectMedia;
}

export interface SkillTier {
  label: string;
  description: string;
  items: string[];
}

export interface HonorItem {
  name: string;
  year: string;
  url?: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  dateRange: string;
  url?: string;
}

export type CertificationCategory = "credential" | "competition";

export interface CertificateExtra {
  label: string;
  image: string;
  thumb: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year?: string;
  category: CertificationCategory;
  note?: string;
  /** Full-size image. Items without one appear in the text-only list. */
  image?: string;
  thumb?: string;
  /** Supporting letter shown next to the certificate in the lightbox. */
  extra?: CertificateExtra;
  verifyUrl?: string;
}

export interface NowItem {
  title: string;
  detail: string;
}

export interface Milestone {
  when: string;
  title: string;
  detail?: string;
}

export type ResearchStatus = "under-review" | "preprint-draft" | "preprint" | "published";

export interface ResearchItem {
  id: string;
  title: string;
  authors: string[];
  /** Exact entry in `authors` to emphasise. */
  highlightAuthor: string;
  /** Short label shown above the title, e.g. "Dept. of ETE, RUET" or "SSRN". */
  venue?: string;
  /** Id of the research project in projects.ts this paper comes from. That project is then not listed again as ongoing research. */
  projectId?: string;
  affiliation?: string;
  status: ResearchStatus;
  statusNote: string;
  summary: string;
  stats: ProjectStat[];
  keywords: string[];
  links?: ProjectLink[];
}
