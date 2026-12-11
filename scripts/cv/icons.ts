/**
 * Icons for the PDFs: the same coloured tool logos the website shows in its Skills section, plus the contact icons.
 *
 * PDFKit cannot draw SVG files with gradients, so each logo is rasterised once with sharp (the Devicon SVGs in
 * src/assets/skills, and react-icons glyphs rendered to SVG text) and embedded as a small PNG. Nothing here ships to
 * the browser.
 *
 * The skill -> logo table mirrors src/lib/skillIcons.tsx (`brandIcons`). That file imports its SVGs through Vite, which
 * a Node script cannot do, so the mapping is repeated here by file name. If a skill is added there, add it here too; a
 * skill missing from this table simply shows no icon.
 */
import path from "node:path";
import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import type { IconType } from "react-icons";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { SiEspressif } from "react-icons/si";
import { LuBot, LuBrain, LuBrainCircuit, LuClapperboard, LuDatabase, LuGlobe, LuLayoutDashboard, LuMail, LuSparkles, LuTelescope } from "react-icons/lu";
import type { PdfImage } from "./assets.ts";

const root = path.resolve(import.meta.dirname, "..", "..");

/** A logo is either a Devicon file in src/assets/skills or a react-icons glyph in a fixed colour. */
type Source = { file: string } | { glyph: IconType; color: string };

const LOGOS: Record<string, Source> = {
  python: { file: "python" },
  fastapi: { file: "fastapi" },
  javascript: { file: "javascript" },
  react: { file: "react" },
  nextjs: { file: "nextjs" },
  postgresql: { file: "postgresql" },
  git: { file: "git" },
  github: { file: "github" },
  typescript: { file: "typescript" },
  tailwind: { file: "tailwindcss" },
  redis: { file: "redis" },
  docker: { file: "docker" },
  scikit: { file: "scikitlearn" },
  firebase: { file: "firebase" },
  rust: { file: "rust" },
  cpp: { file: "cplusplus" },
  csharp: { file: "csharp" },
  unity: { file: "unity" },
  flutter: { file: "flutter" },
  html: { file: "html5" },
  bot: { glyph: LuBot, color: "#7c3aed" },
  sparkles: { glyph: LuSparkles, color: "#d97706" },
  database: { glyph: LuDatabase, color: "#0891b2" },
  brainCircuit: { glyph: LuBrainCircuit, color: "#db2777" },
  dashboard: { glyph: LuLayoutDashboard, color: "#0ea5e9" },
  brain: { glyph: LuBrain, color: "#c026d3" },
  clapper: { glyph: LuClapperboard, color: "#0b84f3" },
  esp: { glyph: SiEspressif, color: "#e7352c" },
  telescope: { glyph: LuTelescope, color: "#f37726" },
};

/** The skills in src/data/skills.ts, as the logos they show (one or two each). */
const SKILL_LOGOS: Record<string, string[]> = {
  Python: ["python"],
  FastAPI: ["fastapi"],
  JavaScript: ["javascript"],
  "React / Next.js": ["react", "nextjs"],
  PostgreSQL: ["postgresql"],
  "LLM APIs & agents": ["bot"],
  "AI prompt engineering": ["sparkles"],
  "Git / GitHub": ["git", "github"],
  TypeScript: ["typescript"],
  "Tailwind CSS": ["tailwind"],
  Redis: ["redis"],
  "Vector databases": ["database"],
  Docker: ["docker"],
  "scikit-learn": ["scikit"],
  "Machine learning": ["brainCircuit"],
  Flet: ["dashboard"],
  Firebase: ["firebase"],
  "Deep learning": ["brain"],
  Rust: ["rust"],
  "C++": ["cpp"],
  "C# / Unity": ["csharp", "unity"],
  Remotion: ["clapper"],
  "ESP32 / embedded": ["esp"],
  Flutter: ["flutter"],
  "astropy / FITS data": ["telescope"],
  HTML: ["html"],
};

/** Words that appear in a project's stack line, matched to a logo. The first matching pattern wins. */
const TOKEN_LOGOS: Array<[RegExp, string]> = [
  [/^python$/i, "python"],
  [/^fastapi$/i, "fastapi"],
  [/^java ?script/i, "javascript"],
  [/^next\.?js$/i, "nextjs"],
  [/^react/i, "react"],
  [/^postgres/i, "postgresql"],
  [/^redis$/i, "redis"],
  [/^docker$/i, "docker"],
  [/^firebase$/i, "firebase"],
  [/^type ?script$/i, "typescript"],
  [/^tailwind/i, "tailwind"],
  [/^flutter$/i, "flutter"],
  [/^rust$/i, "rust"],
  [/^c\+\+$/i, "cpp"],
  [/^c#$/i, "csharp"],
  [/^unity/i, "unity"],
  [/^html/i, "html"],
  [/^esp32/i, "esp"],
  [/^astropy/i, "telescope"],
  [/^flet$/i, "dashboard"],
  [/^remotion$/i, "clapper"],
  [/^scikit/i, "scikit"],
  [/^deep learning/i, "brain"],
];

const SIZE = 96;

async function render(source: Source): Promise<PdfImage> {
  let input: Buffer;
  if ("file" in source) {
    input = await readFile(path.join(root, "src", "assets", "skills", `${source.file}.svg`));
  } else {
    const svg = renderToStaticMarkup(createElement(source.glyph, { size: 256 }));
    input = Buffer.from(svg.replaceAll("currentColor", source.color));
  }
  const { data, info } = await sharp(input, { density: 300 })
    .resize({ width: SIZE, height: SIZE, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

export interface ToolIcons {
  /** Logos by id, ready to embed. */
  logo: Map<string, PdfImage>;
  /** Logos for a skill name from src/data/skills.ts (empty when it has none). */
  forSkill(name: string): PdfImage[];
  /** Logo for one word of a stack line, such as "FastAPI" (undefined when it has none). */
  forToken(token: string): PdfImage | undefined;
}

export async function loadToolIcons(): Promise<ToolIcons> {
  const entries = await Promise.all(Object.entries(LOGOS).map(async ([id, src]) => [id, await render(src)] as const));
  const logo = new Map<string, PdfImage>(entries);
  return {
    logo,
    forSkill: (name) => (SKILL_LOGOS[name] ?? []).map((id) => logo.get(id)).filter((x): x is PdfImage => Boolean(x)),
    forToken: (token) => {
      const hit = TOKEN_LOGOS.find(([re]) => re.test(token.trim()));
      return hit ? logo.get(hit[1]) : undefined;
    },
  };
}

/** Contact icons, in the portfolio's ink colour, for the links beside the QR code. */
export interface ContactIcons {
  email: PdfImage;
  linkedin: PdfImage;
  github: PdfImage;
  website: PdfImage;
}

export async function loadContactIcons(color: string): Promise<ContactIcons> {
  const draw = async (Icon: IconType): Promise<PdfImage> => {
    const svg = renderToStaticMarkup(createElement(Icon, { size: 256 })).replaceAll("currentColor", color);
    const { data, info } = await sharp(Buffer.from(svg), { density: 300 })
      .resize({ width: 128, height: 128, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  };
  const [email, linkedin, github, website] = await Promise.all([draw(LuMail), draw(FaLinkedinIn), draw(FaGithub), draw(LuGlobe)]);
  return { email, linkedin, github, website };
}
