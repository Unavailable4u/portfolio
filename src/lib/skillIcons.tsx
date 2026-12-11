import type { IconType } from "react-icons";
import pythonLogo from "../assets/skills/python.svg";
import fastapiLogo from "../assets/skills/fastapi.svg";
import javascriptLogo from "../assets/skills/javascript.svg";
import reactLogo from "../assets/skills/react.svg";
import nextjsLogo from "../assets/skills/nextjs.svg";
import postgresqlLogo from "../assets/skills/postgresql.svg";
import gitLogo from "../assets/skills/git.svg";
import githubLogo from "../assets/skills/github.svg";
import typescriptLogo from "../assets/skills/typescript.svg";
import tailwindLogo from "../assets/skills/tailwindcss.svg";
import redisLogo from "../assets/skills/redis.svg";
import dockerLogo from "../assets/skills/docker.svg";
import scikitLogo from "../assets/skills/scikitlearn.svg";
import firebaseLogo from "../assets/skills/firebase.svg";
import rustLogo from "../assets/skills/rust.svg";
import cppLogo from "../assets/skills/cplusplus.svg";
import csharpLogo from "../assets/skills/csharp.svg";
import unityLogo from "../assets/skills/unity.svg";
import flutterLogo from "../assets/skills/flutter.svg";
import htmlLogo from "../assets/skills/html5.svg";
import {
  SiCplusplus,
  SiDocker,
  SiDotnet,
  SiEspressif,
  SiFastapi,
  SiFirebase,
  SiFlutter,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiRust,
  SiScikitlearn,
  SiTailwindcss,
  SiTypescript,
  SiUnity,
} from "react-icons/si";
import { LuBot, LuBrain, LuBrainCircuit, LuClapperboard, LuDatabase, LuLayoutDashboard, LuSparkles, LuTelescope } from "react-icons/lu";

/**
 * Logo or glyph for each skill in src/data/skills.ts, matched by the exact skill name.
 * Brand logos come from Simple Icons; skills that have no logo (a concept, not a product) get a plain glyph.
 * A skill missing from this map simply shows no icon, so adding a skill never breaks the page.
 */
const skillIcons: Record<string, IconType[]> = {
  Python: [SiPython],
  FastAPI: [SiFastapi],
  JavaScript: [SiJavascript],
  "React / Next.js": [SiReact, SiNextdotjs],
  PostgreSQL: [SiPostgresql],
  "LLM APIs & agents": [LuBot],
  "AI prompt engineering": [LuSparkles],
  "Git / GitHub": [SiGit, SiGithub],
  TypeScript: [SiTypescript],
  "Tailwind CSS": [SiTailwindcss],
  Redis: [SiRedis],
  "Vector databases": [LuDatabase],
  Docker: [SiDocker],
  "scikit-learn": [SiScikitlearn],
  "Machine learning": [LuBrainCircuit],
  Flet: [LuLayoutDashboard],
  Firebase: [SiFirebase],
  "Deep learning": [LuBrain],
  Rust: [SiRust],
  "C++": [SiCplusplus],
  "C# / Unity": [SiDotnet, SiUnity],
  Remotion: [LuClapperboard],
  "ESP32 / embedded": [SiEspressif],
  Flutter: [SiFlutter],
  "astropy / FITS data": [LuTelescope],
  HTML: [SiHtml5],
};

export function iconsForSkill(name: string): IconType[] {
  return skillIcons[name] ?? [];
}

/**
 * The same skills with their real logos in their own colours (used where the design wants brand colours, not the
 * theme's). Multi-colour logos are the Devicon SVGs in src/assets/skills (MIT, see LICENSE-devicon.txt). Skills with no
 * official logo, because they are a concept or the logo is not in that set, get a glyph in a fixed colour instead.
 */
export type BrandIcon = { kind: "img"; src: string } | { kind: "glyph"; Icon: IconType; color: string };

const img = (src: string): BrandIcon => ({ kind: "img", src });
const glyph = (Icon: IconType, color: string): BrandIcon => ({ kind: "glyph", Icon, color });

const brandIcons: Record<string, BrandIcon[]> = {
  Python: [img(pythonLogo)],
  FastAPI: [img(fastapiLogo)],
  JavaScript: [img(javascriptLogo)],
  "React / Next.js": [img(reactLogo), img(nextjsLogo)],
  PostgreSQL: [img(postgresqlLogo)],
  "LLM APIs & agents": [glyph(LuBot, "#7c3aed")],
  "AI prompt engineering": [glyph(LuSparkles, "#d97706")],
  "Git / GitHub": [img(gitLogo), img(githubLogo)],
  TypeScript: [img(typescriptLogo)],
  "Tailwind CSS": [img(tailwindLogo)],
  Redis: [img(redisLogo)],
  "Vector databases": [glyph(LuDatabase, "#0891b2")],
  Docker: [img(dockerLogo)],
  "scikit-learn": [img(scikitLogo)],
  "Machine learning": [glyph(LuBrainCircuit, "#db2777")],
  Flet: [glyph(LuLayoutDashboard, "#0ea5e9")],
  Firebase: [img(firebaseLogo)],
  "Deep learning": [glyph(LuBrain, "#c026d3")],
  Rust: [img(rustLogo)],
  "C++": [img(cppLogo)],
  "C# / Unity": [img(csharpLogo), img(unityLogo)],
  Remotion: [glyph(LuClapperboard, "#0b84f3")],
  "ESP32 / embedded": [glyph(SiEspressif, "#e7352c")],
  Flutter: [img(flutterLogo)],
  "astropy / FITS data": [glyph(LuTelescope, "#f37726")],
  HTML: [img(htmlLogo)],
};

export function brandIconsForSkill(name: string): BrandIcon[] {
  return brandIcons[name] ?? [];
}
