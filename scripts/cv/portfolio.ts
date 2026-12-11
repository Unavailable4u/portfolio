/**
 * Portfolio PDF: the website as a document. Same look as the site (cream paper, Cormorant Garamond headings,
 * DM Sans text, terracotta and gold accents), with screenshots, project and research write-ups, experience, skills
 * and certificates. Every project, paper, certificate and profile has a real, clickable link, so the PDF works as a
 * portfolio on its own. The last section is a QR code to the live site with the profile links (icon and address,
 * each one clickable) beside it, so anyone holding only the PDF (or a printout) can open the interactive version.
 *
 * Space is used tightly: projects and certificates sit in three or four columns, papers and roles in two, and
 * sections follow each other on the page instead of each starting a new one.
 *
 * Facts come from src/data and the Ivory content helpers, the same sources the website uses.
 */
import QRCode from "qrcode";
import sharp from "sharp";
import { A4, Flow, createDocument, link, type Block, type Built, type PDF, type Run, type TextStyle } from "./kit.ts";
import { CORMORANT, DM, registerPortfolioFonts } from "./fonts.ts";
import { jpeg, jpegBox, publicFile, type PdfImage } from "./assets.ts";
import { loadContactIcons, loadToolIcons, type ContactIcons, type ToolIcons } from "./icons.ts";
import { absoluteUrl, certificateUrl, contactDetails, metaKeywords, proofLinks, type CvData } from "./data.ts";
import { sanitize } from "./text.ts";
import { aboutParagraphs, facts, featuredProjects, otherProjects, researchCards, services, statusView, titleOf, stackOf } from "../../src/layouts/ivory/content.ts";
import type { ResearchCard } from "../../src/layouts/ivory/content.ts";
import type { CertificationItem, ProjectItem } from "../../src/types/index.ts";

const C = {
  paper: "#f5f0e6",
  panel: "#ece3d2",
  ink: "#16130f",
  text: "#3d372d",
  muted: "#6b6253",
  accent: "#b4532a",
  gold: "#b8923f",
  goldDark: "#8c6a22",
  rule: "#d9cdb4",
  qrPaper: "#fffdf8",
};

const MX = 48;
const TOP = 54;
const BOTTOM = A4.height - 58;
const W = A4.width - 2 * MX;

const body: TextStyle = { font: DM.regular, size: 9, color: C.text, lineHeight: 1.55 };
const small: TextStyle = { font: DM.regular, size: 7.8, color: C.muted, lineHeight: 1.5 };

// Grid sizes. Projects use three columns, papers and roles two, certificates four.
const GAP = 10;
const PAD = 8;
const COL3 = (W - 2 * GAP) / 3;
const COL2 = (W - 12) / 2;
const IMG_W = COL3 - 2 * PAD;
/** Project screenshots are shown at 16:10, the shape of most of them, so they are not cropped to a thin strip. */
const IMG_H = Math.round(IMG_W * 0.625 * 10) / 10;
const CERT_COLS = 4;
const CERT_W = (W - (CERT_COLS - 1) * GAP) / CERT_COLS;
const CERT_H = Math.round(CERT_W * 0.7 * 10) / 10;

// --------------------------------------------------------------------------
// Images, prepared before the document is built (sharp is async, PDFKit is not)

export interface PortfolioImages {
  portrait: PdfImage;
  project: Map<string, PdfImage>;
  cert: Map<string, PdfImage>;
  tools: ToolIcons;
  contact: ContactIcons;
}

const cardImagePath = (p: ProjectItem): string | undefined => p.media?.screenshots?.[0] ?? p.media?.thumbnail;

export async function loadPortfolioImages(data: CvData): Promise<PortfolioImages> {
  const [portrait, tools, contact] = await Promise.all([
    jpeg("/ivory/portrait.webp", { width: 760, quality: 84, grayscale: true, crop: { left: 70, top: 0, width: 685, height: 1100 } }),
    loadToolIcons(),
    loadContactIcons(C.ink),
  ]);
  const project = new Map<string, PdfImage>();
  await Promise.all(
    [...featuredProjects, ...otherProjects].map(async (p) => {
      const path = cardImagePath(p);
      if (!path) return;
      // Very wide images are shown whole on the card colour; the rest fill the box.
      const meta = await sharp(publicFile(path)).metadata();
      const wide = (meta.width ?? 1) / (meta.height ?? 1) > 2.0;
      project.set(p.id, await jpegBox(path, { width: IMG_W, height: IMG_H, fit: wide ? "contain" : "cover", background: wide ? C.panel : "#ffffff", position: "top", quality: 74, scale: 2.6 }));
    }),
  );
  const cert = new Map<string, PdfImage>();
  await Promise.all(
    data.certifications
      .filter((c) => c.thumb)
      .map(async (c) => {
        cert.set(c.id, await jpegBox(c.thumb as string, { width: CERT_W, height: CERT_H, fit: "contain", background: C.panel, quality: 72, scale: 2.4 }));
      }),
  );
  return { portrait, project, cert, tools, contact };
}

// --------------------------------------------------------------------------
// Small building blocks

/** Uppercase, letter-spaced label such as "RESEARCH". */
const label = (text: string, color = C.accent, size = 7.4, spacing = 1.8): Run => ({ text: text.toUpperCase(), font: DM.bold, size, color, spacing });

/** Builds blocks at a given width without placing them anywhere, for use inside cards and columns. */
function builder(doc: PDF, built: Built, width: number): Flow {
  return new Flow({ doc, pager: built.pager, x: 0, width, top: 0, bottom: 1e6 });
}

const sum = (blocks: Block[]) => blocks.reduce((n, b) => n + b.h, 0);

/** Blocks stacked and drawn together at one position. */
function stack(blocks: Block[]): Block {
  return {
    h: sum(blocks),
    draw: (x, y) => {
      let cy = y;
      for (const b of blocks) {
        b.draw(x, cy);
        cy += b.h;
      }
    },
  };
}

/** Panel with a thin rule border and a short gold tick on top, around blocks built at (width - 2 * pad). `minH` lets a row of cards share one height. */
function card(doc: PDF, built: Built, width: number, pad: number, minH: number, make: (inner: Flow) => Block[]): Block {
  const inner = builder(doc, built, width - 2 * pad);
  const blocks = [inner.spacer(0), ...make(inner)];
  const h = Math.max(sum(blocks) + 2 * pad, minH);
  return {
    h,
    draw: (x, y) => {
      doc.save().rect(x, y, width, h).fill(C.panel).restore();
      doc.save().lineWidth(0.6).strokeColor(C.rule).rect(x + 0.3, y + 0.3, width - 0.6, h - 0.6).stroke().restore();
      doc.save().lineWidth(2).strokeColor(C.gold).moveTo(x + pad, y + 1).lineTo(x + pad + 28, y + 1).stroke().restore();
      let cy = y + pad;
      for (const b of blocks) {
        b.draw(x + pad, cy);
        cy += b.h;
      }
    },
  };
}

/** Equal-width columns. Each column is a list of blocks built at the column width. */
function columns(doc: PDF, built: Built, width: number, gap: number, cols: Array<(inner: Flow) => Block[]>): Block {
  const cw = (width - gap * (cols.length - 1)) / cols.length;
  const stacks = cols.map((make) => stack(make(builder(doc, built, cw))));
  return {
    h: Math.max(...stacks.map((s) => s.h)),
    draw: (x, y) => stacks.forEach((s, i) => s.draw(x + i * (cw + gap), y)),
  };
}

/** Items laid out `cols` to a row, each row as tall as its tallest item. `make` receives the row height to fill. */
function gridRows<T>(items: T[], cols: number, colW: number, gap: number, make: (item: T, minH: number) => Block): Block[] {
  const rows: Block[] = [];
  for (let i = 0; i < items.length; i += cols) {
    const chunk = items.slice(i, i + cols);
    const h = Math.max(...chunk.map((it) => make(it, 0).h));
    const blocks = chunk.map((it) => make(it, h));
    rows.push({ h, draw: (x, y) => blocks.forEach((b, j) => b.draw(x + j * (colW + gap), y)) });
  }
  return rows;
}

interface PillStyle {
  size: number;
  h: number;
  padX: number;
  gap: number;
}
const PILL: PillStyle = { size: 6.9, h: 18, padX: 9, gap: 6 };
const PILL_SMALL: PillStyle = { size: 5.7, h: 12.5, padX: 5.5, gap: 3.5 };

/** Rounded outline buttons with real links, wrapped over as many rows as needed. */
function pills(doc: PDF, width: number, links: Array<{ label: string; url: string }>, st: PillStyle = PILL): Block {
  const { size, h, padX, gap } = st;
  const spacing = size < 6.5 ? 0.6 : 1;
  doc.font(DM.bold).fontSize(size);
  const items = links.map((l) => ({ ...l, text: sanitize(l.label.toUpperCase()), w: doc.widthOfString(sanitize(l.label.toUpperCase()), { characterSpacing: spacing }) + 2 * padX }));
  const rows: Array<typeof items> = [[]];
  let rowW = 0;
  for (const it of items) {
    if (rowW + it.w > width && rows[rows.length - 1].length) {
      rows.push([]);
      rowW = 0;
    }
    rows[rows.length - 1].push(it);
    rowW += it.w + gap;
  }
  return {
    h: rows.length * (h + gap) - gap,
    draw: (x, y) => {
      rows.forEach((row, r) => {
        let cx = x;
        const cy = y + r * (h + gap);
        for (const it of row) {
          doc.save().lineWidth(0.6).strokeColor(C.ink).roundedRect(cx, cy, it.w, h, 2).stroke().restore();
          doc.font(DM.bold).fontSize(size).fillColor(C.ink).text(it.text, cx + padX, cy + (h - size) / 2 - 0.5, { lineBreak: false, characterSpacing: spacing });
          doc.link(cx, cy, it.w, h, it.url);
          cx += it.w + gap;
        }
      });
    },
  };
}

/** Up to three numbers with captions under a hairline. */
function statRow(doc: PDF, width: number, stats: Array<{ value: string; label: string }>, o: { value: number; label: number; h: number } = { value: 19, label: 6.9, h: 46 }): Block {
  const items = stats.slice(0, 3);
  if (items.length === 0) return { h: 0, draw: () => {} };
  const cw = width / 3;
  return {
    h: o.h,
    draw: (x, y) => {
      doc.save().lineWidth(0.6).strokeColor(C.rule).moveTo(x, y + 0.3).lineTo(x + width, y + 0.3).stroke().restore();
      items.forEach((s, i) => {
        const cx = x + i * cw;
        doc.font(CORMORANT.medium).fontSize(o.value).fillColor(C.ink).text(sanitize(s.value), cx, y + o.h * 0.17, { width: cw - 4, lineBreak: false, ellipsis: true });
        doc.font(DM.regular).fontSize(o.label).fillColor(C.muted).text(sanitize(s.label), cx, y + o.h * 0.17 + o.value * 1.12, { width: cw - 5, height: o.label * 2.7, lineGap: 0.3, ellipsis: true });
      });
    },
  };
}

function image(doc: PDF, img: PdfImage | undefined, width: number, height: number): Block {
  if (!img) return { h: 0, draw: () => {} };
  return {
    h: height,
    draw: (x, y) => {
      doc.image(img.data, x, y, { width, height });
      doc.save().lineWidth(0.4).strokeColor(C.rule).rect(x, y, width, height).stroke().restore();
    },
  };
}

/** Small logo (or logos) followed by a name, with a hairline under it: one row of the skills list. */
function iconLine(doc: PDF, width: number, text: string, icons: PdfImage[]): Block {
  const rowH = 17;
  const icon = 9.5;
  return {
    h: rowH,
    draw: (x, y) => {
      let cx = x;
      icons.forEach((ic) => {
        doc.image(ic.data, cx, y + (rowH - icon) / 2 - 1, { width: icon, height: icon });
        cx += icon + 2.5;
      });
      if (icons.length === 0) cx += 0;
      doc.font(DM.regular).fontSize(8.6).fillColor(C.text).text(sanitize(text), cx + 3, y + (rowH - 8.6) / 2 - 1.4, { lineBreak: false });
      doc.save().lineWidth(0.4).strokeColor(C.rule).moveTo(x, y + rowH - 0.2).lineTo(x + width, y + rowH - 0.2).stroke().restore();
    },
  };
}

/** The tools a project uses: each word with its logo when there is one, wrapped over as many lines as needed. */
function toolRow(doc: PDF, width: number, stackLine: string, tools: ToolIcons): Block {
  const size = 6.6;
  const icon = 7.6;
  const lineH = 10.6;
  const tokens = stackLine
    .split(/\s*[·,]\s*/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 7);
  doc.font(DM.medium).fontSize(size);
  const items = tokens.map((t) => {
    const logo = tools.forToken(t);
    const text = sanitize(t);
    return { text, logo, w: (logo ? icon + 2.5 : 0) + doc.widthOfString(text) + 7 };
  });
  const rows: Array<typeof items> = [[]];
  let rowW = 0;
  for (const it of items) {
    if (rowW + it.w - 7 > width && rows[rows.length - 1].length) {
      rows.push([]);
      rowW = 0;
    }
    rows[rows.length - 1].push(it);
    rowW += it.w;
  }
  return {
    h: rows.length * lineH,
    draw: (x, y) => {
      rows.forEach((row, r) => {
        let cx = x;
        const cy = y + r * lineH;
        for (const it of row) {
          if (it.logo) {
            doc.image(it.logo.data, cx, cy + (lineH - icon) / 2 - 0.4, { width: icon, height: icon });
            cx += icon + 2.5;
          }
          doc.font(DM.medium).fontSize(size).fillColor(C.text).text(it.text, cx, cy + (lineH - size) / 2 - 0.9, { lineBreak: false });
          cx += doc.widthOfString(it.text) + 7;
        }
      });
    },
  };
}

const bookmark = (doc: PDF, title: string): Block => ({ h: 0, draw: () => void doc.outline.addItem(sanitize(title)) });

/** Section opener: small label, title with an italic accent word, a short gold divider and (optionally) one line of context. */
function sectionIntro(doc: PDF, f: Flow, tag: string, before: string, italic: string, after: string, intro?: string): Block[] {
  const title: Run[] = [{ text: before }, { text: italic, font: CORMORANT.italic, color: C.accent }, { text: after }];
  return [
    bookmark(doc, `${before}${italic}${after}`.trim()),
    f.spacer(8),
    f.text([label(tag, C.accent, 7)], { ...body, size: 7, align: "center" }),
    f.spacer(2),
    f.text(title, { font: CORMORANT.medium, size: 25, color: C.ink, lineHeight: 1.1, align: "center" }),
    f.spacer(6),
    {
      h: 2,
      draw: (x, y) => void doc.save().lineWidth(1.2).strokeColor(C.gold).moveTo(x + W / 2 - 16, y + 1).lineTo(x + W / 2 + 16, y + 1).stroke().restore(),
    },
    ...(intro ? [f.spacer(6), f.text(intro, { ...body, color: C.muted, align: "center", size: 8.4 })] : []),
    f.spacer(12),
  ];
}

// --------------------------------------------------------------------------
// Cards

function projectCard(doc: PDF, built: Built, p: ProjectItem, images: PortfolioImages, minH: number): Block {
  return card(doc, built, COL3, PAD, minH, (c) => {
    const status = p.status ? statusView[p.status].label : "";
    const meta = [status, p.team].filter(Boolean).join("  ·  ");
    const links = proofLinks(p).map((l) => ({ label: l.label, url: l.url }));
    const hasImage = images.project.has(p.id);
    return [
      image(doc, images.project.get(p.id), IMG_W, IMG_H),
      ...(hasImage ? [c.spacer(7)] : []),
      c.text([label(meta || "Project", C.accent, 5.6, 1.1)], { ...body, size: 5.6 }),
      c.spacer(1.5),
      c.text(titleOf(p), { font: CORMORANT.medium, size: 14.5, color: C.ink, lineHeight: 1.1 }),
      c.spacer(3.5),
      toolRow(doc, IMG_W, stackOf(p), images.tools),
      c.spacer(4),
      c.text(p.summary, { ...body, size: 7.1, lineHeight: 1.42 }),
      c.spacer(5),
      statRow(doc, IMG_W, p.stats ?? [], { value: 12.5, label: 5.6, h: 38 }),
      ...(p.stats?.length ? [c.spacer(4)] : []),
      ...(links.length ? [pills(doc, IMG_W, links, PILL_SMALL)] : []),
    ];
  });
}

function researchCard(doc: PDF, built: Built, r: ResearchCard, minH: number): Block {
  const pad = 10;
  const inner = COL2 - 2 * pad;
  return card(doc, built, COL2, pad, minH, (c) => {
    const authors: Run[] = [];
    r.authors?.forEach((a, i) => {
      authors.push(a === r.highlightAuthor ? { text: a, font: DM.bold, color: C.ink } : { text: a });
      if (i < (r.authors?.length ?? 0) - 1) authors.push({ text: ", " });
    });
    const links = [
      ...(r.code ? [{ label: "Code", url: r.code.url }] : []),
      ...(r.main ? [{ label: r.main.cta, url: absoluteUrl(r.main.link.url) }] : []),
    ];
    return [
      c.text([label(r.eyebrow, C.accent, 5.8, 1.2), { text: "   " }, label(r.status, C.muted, 5.8, 1.2)], { ...body, size: 5.8 }),
      c.spacer(3),
      c.text(r.title, { font: CORMORANT.medium, size: 14.5, color: C.ink, lineHeight: 1.12 }),
      c.spacer(3),
      c.text(r.authors ? authors : (r.stack ?? ""), { ...small, size: 6.8, lineHeight: 1.4 }),
      c.spacer(5),
      c.text(r.summary.join(" "), { ...body, size: 7.5, lineHeight: 1.45 }),
      c.spacer(3),
      ...r.highlights.slice(0, 2).flatMap((b) => [c.bullet(b, { ...body, size: 7.2, lineHeight: 1.4 }, { glyph: "–", glyphColor: C.accent, indent: 9 }), c.spacer(1.5)]),
      c.spacer(4),
      statRow(doc, inner, r.stats, { value: 15, label: 6, h: 36 }),
      ...(r.stats.length ? [c.spacer(4)] : []),
      c.text(r.keywords.join("  ·  "), { ...small, size: 6.3, lineHeight: 1.4 }),
      c.spacer(6),
      ...(links.length ? [pills(doc, inner, links, PILL_SMALL)] : []),
    ];
  });
}

/** One role: dates, title, organisation, two bullets and its proof links. */
function roleColumn(doc: PDF, e: CvData["experience"][number]) {
  return (inner: Flow): Block[] => {
    const links = (e.links ?? []).map((l) => ({ label: l.label, url: absoluteUrl(l.url) }));
    return [
      inner.text([label(e.dateRange, C.accent, 5.8, 1.2)], { ...body, size: 5.8 }),
      inner.spacer(2),
      inner.text(e.role, { font: CORMORANT.medium, size: 13.5, color: C.ink, lineHeight: 1.12 }),
      inner.text([e.orgUrl ? link(e.org, e.orgUrl, { font: DM.medium, color: C.ink, underline: true }) : { text: e.org, font: DM.medium, color: C.ink }, { text: `  ·  ${e.location}`, color: C.muted }], { ...body, size: 7.2, lineHeight: 1.45 }),
      inner.spacer(4),
      ...e.bullets.slice(0, 2).flatMap((b) => [inner.bullet(b, { ...body, size: 7.3, lineHeight: 1.42 }, { glyph: "–", glyphColor: C.accent, indent: 9 }), inner.spacer(1.5)]),
      ...(links.length ? [inner.spacer(3), pills(doc, COL2, links, PILL_SMALL)] : []),
    ];
  };
}

// --------------------------------------------------------------------------
// QR code, drawn as vector squares so it stays sharp at any zoom

function drawQr(doc: PDF, text: string, x: number, y: number, size: number): void {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const quiet = 2;
  const cell = size / (n + quiet * 2);
  doc.save().rect(x, y, size, size).fill(C.qrPaper).restore();
  doc.save().fillColor(C.ink);
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (qr.modules.get(r, c)) doc.rect(x + (c + quiet) * cell, y + (r + quiet) * cell, cell + 0.15, cell + 0.15).fill();
    }
  }
  doc.restore();
}

/** The QR code with its caption on the left, and the profile links (icon, then address, all clickable) beside it. */
function connectBlock(doc: PDF, images: PortfolioImages, c: ReturnType<typeof contactDetails>): Block {
  const qs = 122;
  const rowH = 30;
  const rows = [
    { icon: images.contact.email, text: c.email.text, url: c.email.url },
    { icon: images.contact.linkedin, text: c.linkedin.text, url: c.linkedin.url },
    { icon: images.contact.github, text: c.github.text, url: c.github.url },
    { icon: images.contact.website, text: c.site.text, url: c.site.url },
  ];
  const h = Math.max(qs + 24, 22 + rows.length * rowH);
  return {
    h,
    draw: (x, y) => {
      drawQr(doc, c.site.url, x, y, qs);
      doc.save().lineWidth(0.6).strokeColor(C.rule).rect(x, y, qs, qs).stroke().restore();
      doc.link(x, y, qs, qs, c.site.url);
      doc.font(DM.bold).fontSize(6).fillColor(C.accent).text("SCAN TO OPEN THE WEBSITE", x, y + qs + 9, { width: qs, align: "center", lineBreak: false, characterSpacing: 1.1 });

      const lx = x + qs + 34;
      doc.font(DM.bold).fontSize(6.4).fillColor(C.accent).text("FIND ME ONLINE", lx, y + 2, { lineBreak: false, characterSpacing: 1.6 });
      rows.forEach((r, i) => {
        const ry = y + 22 + i * rowH;
        doc.save().lineWidth(0.5).strokeColor(C.rule).moveTo(lx, ry).lineTo(x + W, ry).stroke().restore();
        const icon = 13;
        doc.image(r.icon.data, lx, ry + (rowH - icon) / 2, { width: icon, height: icon });
        const text = sanitize(r.text);
        doc.font(DM.medium).fontSize(10.5).fillColor(C.ink).text(text, lx + icon + 12, ry + (rowH - 10.5) / 2 - 1.2, { lineBreak: false, underline: true, link: r.url });
        doc.link(lx, ry, x + W - lx, rowH, r.url);
      });
      doc.save().lineWidth(0.5).strokeColor(C.rule).moveTo(lx, y + 22 + rows.length * rowH).lineTo(x + W, y + 22 + rows.length * rowH).stroke().restore();
    },
  };
}

// --------------------------------------------------------------------------

export function buildPortfolio(data: CvData, images: PortfolioImages): Built {
  const { profile } = data;
  const built = createDocument(
    {
      title: `${profile.name} - Portfolio`,
      author: profile.name,
      subject: `${profile.title}. Portfolio: projects, research, experience and certificates.`,
      keywords: metaKeywords,
    },
    () => {
      built.doc.save().rect(0, 0, A4.width, A4.height).fill(C.paper).restore();
    },
  );
  registerPortfolioFonts(built.doc);
  built.pager.add();
  const { doc } = built;
  const c = contactDetails(profile);

  // ============================ Cover ============================
  const words = profile.name.split(/\s+/);
  const nameLines = [words.slice(0, -2).join(" "), words.slice(-2).join(" ")];
  const tagline = "Building AI systems that hold up";

  doc.save().lineWidth(0.8).strokeColor(C.accent).moveTo(MX, 92).lineTo(MX + 26, 92).stroke().restore();
  doc.font(DM.bold).fontSize(7.6).fillColor(C.accent).text("PORTFOLIO", MX + 36, 88.5, { lineBreak: false, characterSpacing: 2 });
  doc.font(CORMORANT.medium).fontSize(48).fillColor(C.ink);
  doc.text(sanitize(nameLines[0]), MX, 112, { lineBreak: false });
  doc.text(sanitize(nameLines[1]), MX, 160, { lineBreak: false });

  const coverFlow = new Flow({ doc, pager: built.pager, x: MX, width: 252, top: 226, bottom: 700, page: 1 });
  coverFlow.place(
    coverFlow.text(
      [{ text: `${tagline} — from multi-agent software to ` }, { text: "signal research", font: CORMORANT.italic, color: C.accent }, { text: "." }],
      { font: CORMORANT.regular, size: 20, color: C.ink, lineHeight: 1.18 },
    ),
    coverFlow.spacer(12),
    coverFlow.text(
      "An ETE student at RUET who builds end to end: a 70+ agent workspace, a governed code-evolution framework, and a lightweight radio-signal classifier now under peer review.",
      { ...body, color: C.muted, size: 9.2 },
    ),
  );

  // Portrait: just the photo, no frame
  const pw = 196;
  const ph = (pw * images.portrait.height) / images.portrait.width;
  const px = A4.width - MX - pw;
  const py = 74;
  doc.image(images.portrait.data, px, py, { width: pw, height: ph });

  // About
  const aboutTop = Math.max(coverFlow.y, py + ph) + 34;
  const aboutFlow = new Flow({ doc, pager: built.pager, x: MX, width: W, top: aboutTop, bottom: BOTTOM, page: 1 });
  aboutFlow.place(
    aboutFlow.text([label("About")], { ...body, size: 7.4 }),
    aboutFlow.spacer(5),
    aboutFlow.text(aboutParagraphs[0] ?? "", { font: CORMORANT.regular, size: 15, color: C.ink, lineHeight: 1.3 }),
    aboutFlow.spacer(8),
    aboutFlow.text(aboutParagraphs[1] ?? "", { ...body, color: C.muted }),
    aboutFlow.spacer(14),
    columns(doc, built, W, 14, facts.map((fact) => (inner: Flow) => [
      inner.rule(C.rule, 0.6, 0, 7),
      inner.text([label(fact.label, C.accent, 6.6)], { ...body, size: 6.6 }),
      inner.spacer(3),
      inner.text(fact.value, { ...body, size: 8.6, color: C.ink, lineHeight: 1.4 }),
    ])),
  );

  // ============================ What I do + Work ============================
  // One flow for everything after the cover: sections follow each other on the page instead of each opening a new one.
  const flow = new Flow({ doc, pager: built.pager, x: MX, width: W, top: TOP, bottom: BOTTOM, page: 1 });
  flow.y = aboutFlow.y + 18;

  flow.hold(...sectionIntro(doc, flow, "How I can help", "What I ", "do", ""));
  flow.place(
    columns(doc, built, W, 14, services.map((s) => (inner: Flow) => [
      inner.rule(C.ink, 0.8, 0, 7),
      inner.text(s.title, { font: CORMORANT.medium, size: 13.5, color: C.ink, lineHeight: 1.15 }),
      inner.spacer(3),
      inner.text(s.text, { ...body, size: 7.4, lineHeight: 1.45, color: C.muted }),
    ])),
    flow.spacer(8),
  );

  flow.hold(...sectionIntro(doc, flow, "Selected work", "Things I've ", "built", "", "Each one links to its code, a live version or a film."));
  const listed = [...featuredProjects, ...otherProjects];
  const rows = gridRows(listed, 3, COL3, GAP, (p, minH) => projectCard(doc, built, p, images, minH));
  rows.forEach((row) => flow.place(row, flow.spacer(GAP)));

  // ============================ Research ============================
  flow.hold(flow.spacer(8), ...sectionIntro(doc, flow, "Research", "Papers and ", "ongoing", " research", "Where a paper is still under review, the manuscript is shared on request."));
  gridRows(researchCards, 2, COL2, 12, (r, minH) => researchCard(doc, built, r, minH)).forEach((row) => flow.place(row, flow.spacer(12)));

  // ============================ Experience ============================
  flow.hold(flow.spacer(8), ...sectionIntro(doc, flow, "Experience", "Roles & ", "teams", ""));
  for (let i = 0; i < data.experience.length; i += 2) {
    const pair = data.experience.slice(i, i + 2);
    flow.place(columns(doc, built, W, 12, pair.map((e) => roleColumn(doc, e))), flow.rule(C.rule, 0.5, 7, 7));
  }

  // ============================ Skills, education, honors ============================
  flow.hold(flow.spacer(8), ...sectionIntro(doc, flow, "Skills", "Tools I ", "reach for", ""));
  flow.place(
    columns(doc, built, W, 18, data.skills.map((tier) => (inner: Flow) => [
      inner.text([label(tier.label)], { ...body, size: 7 }),
      inner.spacer(3),
      inner.text(tier.description, { font: CORMORANT.italic, size: 12, color: C.ink, lineHeight: 1.2 }),
      inner.spacer(4),
      inner.rule(C.ink, 0.7, 0, 3),
      ...tier.items.map((it) => iconLine(doc, inner.width, it, images.tools.forSkill(it))),
    ])),
    flow.spacer(16),
  );

  flow.place(
    columns(doc, built, W, 24, [
      (inner) => [
        inner.text([label("Education")], { ...body, size: 7 }),
        inner.spacer(5),
        ...data.education.flatMap((e) => [
          inner.text(e.url ? [link(e.institution, e.url, { font: CORMORANT.medium, size: 13.5, color: C.ink, underline: true })] : [{ text: e.institution, font: CORMORANT.medium, size: 13.5, color: C.ink }], { ...body, size: 13.5, lineHeight: 1.2 }),
          inner.text(e.degree, { ...body, size: 8 }),
          inner.text(`${e.dateRange}  ·  ${e.location}`, { ...small, size: 7.2 }),
          inner.spacer(8),
        ]),
        inner.text([label("Languages")], { ...body, size: 7 }),
        inner.spacer(3),
        inner.text(profile.languages.map((l) => `${l.name} (${l.level})`).join("  ·  "), { ...body, size: 8.2 }),
      ],
      (inner) => [
        inner.text([label("Honors")], { ...body, size: 7 }),
        inner.spacer(5),
        ...data.honors.flatMap((h) => [
          inner.text(h.url ? [link(h.name, h.url, { font: DM.medium, color: C.ink, underline: true })] : h.name, { ...body, size: 8.2, color: C.ink, lineHeight: 1.35 }),
          inner.text(h.year, { ...small, size: 7, color: C.accent }),
          inner.spacer(5),
        ]),
      ],
    ]),
    flow.spacer(8),
  );

  // ============================ Certificates ============================
  flow.hold(flow.spacer(8), ...sectionIntro(doc, flow, "Certificates", "Proof, not just ", "claims", "", "Each thumbnail opens the certificate; verify links go to the issuer."));
  const certs = data.certifications.filter((x) => images.cert.has(x.id));
  gridRows(certs, CERT_COLS, CERT_W, GAP, (cert: CertificationItem) => {
    const url = certificateUrl(cert);
    const verify = cert.verifyUrl;
    const thumb = images.cert.get(cert.id);
    const f = builder(doc, built, CERT_W);
    const blk: Block = {
      h: CERT_H,
      draw: (x, y) => {
        if (!thumb) return;
        doc.image(thumb.data, x, y, { width: CERT_W, height: CERT_H });
        doc.save().lineWidth(0.5).strokeColor(C.rule).rect(x, y, CERT_W, CERT_H).stroke().restore();
        if (url) doc.link(x, y, CERT_W, CERT_H, url);
      },
    };
    return stack([
      blk,
      f.spacer(4),
      f.text([label(cert.year ?? "", C.accent, 5.6, 1.1)], { ...body, size: 5.6 }),
      f.text(url ? [link(cert.name, url, { font: DM.medium, color: C.ink })] : cert.name, { ...body, size: 6.9, lineHeight: 1.32 }),
      f.text([{ text: cert.issuer }, ...(verify ? [{ text: "  ·  " }, link("Verify", verify, { color: C.accent, underline: true })] : [])], { ...small, size: 6.2, lineHeight: 1.4 }),
      f.spacer(9),
    ]);
  }).forEach((row) => flow.place(row));

  // ============================ QR code and profile links ============================
  flow.hold(flow.spacer(6), ...sectionIntro(doc, flow, "Interactive version", "See it ", "live", "", "The website has the demos, films and full project write-ups that a PDF cannot hold."));
  flow.place(connectBlock(doc, images, c));

  // ============================ Footers ============================
  const total = built.pager.count;
  for (let i = 1; i < total; i += 1) {
    doc.switchToPage(i);
    doc.save().lineWidth(0.5).strokeColor(C.rule).moveTo(MX, A4.height - 44).lineTo(MX + W, A4.height - 44).stroke().restore();
    doc.font(DM.regular).fontSize(7).fillColor(C.muted);
    doc.text(sanitize(`${profile.name}  ·  Portfolio`), MX, A4.height - 36, { lineBreak: false, characterSpacing: 0.6 });
    doc.text(`${i + 1} / ${total}`, MX, A4.height - 36, { width: W, align: "right", lineBreak: false });
  }

  doc.end();
  return built;
}
