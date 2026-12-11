/**
 * Embedded fonts for the CV and portfolio PDFs. PDFKit's built-in fonts are only Helvetica, Times and Courier,
 * so anything that should look different (Computer Modern for the LaTeX-style Signature CV, Raleway and Inter
 * for the Modern CV, Cormorant Garamond and DM Sans for the portfolio) is embedded from the font packages in
 * node_modules. All of them are build-time dev dependencies; nothing here ships to the browser.
 */
import path from "node:path";
import type { PDF } from "./kit.ts";

const modules = path.resolve(import.meta.dirname, "..", "..", "node_modules");
const file = (...parts: string[]) => path.join(modules, ...parts);
const fontsource = (pkg: string, name: string, weight: number, style: "normal" | "italic" = "normal") =>
  file("@fontsource", pkg, "files", `${name}-latin-${weight}-${style}.woff`);

/** Computer Modern Unicode, the typeface LaTeX uses by default. */
export const CM = { regular: "CM", bold: "CM-Bold", italic: "CM-Italic", boldItalic: "CM-BoldItalic", mono: "CM-Mono" } as const;

export function registerComputerModern(doc: PDF): void {
  const cm = (name: string) => file("computer-modern", "fonts", name);
  doc.registerFont(CM.regular, cm("cmu-serif-500-roman.ttf"));
  doc.registerFont(CM.bold, cm("cmu-serif-700-roman.ttf"));
  doc.registerFont(CM.italic, cm("cmu-serif-500-italic.ttf"));
  doc.registerFont(CM.boldItalic, cm("cmu-serif-700-italic.ttf"));
  doc.registerFont(CM.mono, cm("cmu-typewriter-text-500-roman.ttf"));
}

export const RALEWAY = { light: "Raleway-Light", regular: "Raleway", semibold: "Raleway-SemiBold", bold: "Raleway-Bold", black: "Raleway-ExtraBold" } as const;
export const INTER = { light: "Inter-Light", regular: "Inter", medium: "Inter-Medium", semibold: "Inter-SemiBold" } as const;

export function registerModernFonts(doc: PDF): void {
  doc.registerFont(RALEWAY.light, fontsource("raleway", "raleway", 300));
  doc.registerFont(RALEWAY.regular, fontsource("raleway", "raleway", 400));
  doc.registerFont(RALEWAY.semibold, fontsource("raleway", "raleway", 600));
  doc.registerFont(RALEWAY.bold, fontsource("raleway", "raleway", 700));
  doc.registerFont(RALEWAY.black, fontsource("raleway", "raleway", 800));
  doc.registerFont(INTER.light, fontsource("inter", "inter", 300));
  doc.registerFont(INTER.regular, fontsource("inter", "inter", 400));
  doc.registerFont(INTER.medium, fontsource("inter", "inter", 500));
  doc.registerFont(INTER.semibold, fontsource("inter", "inter", 600));
}

export const CORMORANT = { regular: "Cormorant", medium: "Cormorant-Medium", semibold: "Cormorant-SemiBold", italic: "Cormorant-Italic", mediumItalic: "Cormorant-MediumItalic" } as const;
export const DM = { regular: "DMSans", medium: "DMSans-Medium", bold: "DMSans-Bold" } as const;

export function registerPortfolioFonts(doc: PDF): void {
  doc.registerFont(CORMORANT.regular, fontsource("cormorant-garamond", "cormorant-garamond", 400));
  doc.registerFont(CORMORANT.medium, fontsource("cormorant-garamond", "cormorant-garamond", 500));
  doc.registerFont(CORMORANT.semibold, fontsource("cormorant-garamond", "cormorant-garamond", 600));
  doc.registerFont(CORMORANT.italic, fontsource("cormorant-garamond", "cormorant-garamond", 400, "italic"));
  doc.registerFont(CORMORANT.mediumItalic, fontsource("cormorant-garamond", "cormorant-garamond", 500, "italic"));
  doc.registerFont(DM.regular, fontsource("dm-sans", "dm-sans", 400));
  doc.registerFont(DM.medium, fontsource("dm-sans", "dm-sans", 500));
  doc.registerFont(DM.bold, fontsource("dm-sans", "dm-sans", 700));
}
