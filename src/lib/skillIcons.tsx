import type { IconType } from "react-icons";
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
