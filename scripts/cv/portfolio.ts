/**
 * Portfolio PDF: the website as a document. Same look as the site (cream paper, Cormorant Garamond headings,
 * DM Sans text, terracotta and gold accents), with screenshots, project and research write-ups, experience, skills
 * and certificates. Every project, paper, certificate and profile has a real, clickable link, so the PDF works as a
 * portfolio on its own. The last page is a QR code to the live site, so anyone holding only the PDF (or a printout)
 * can open the interactive version.
 *
 * Facts come from src/data and the Ivory content helpers, the same sources the website uses.
 */
import QRCode from "qrcode";
import { A4, Flow, createDocument, link, type Block, type Built, type PDF, type Run, type TextStyle } from "./kit.ts";
import { CORMORANT, DM, registerPortfolioFonts } from "./fonts.ts";
import { jpeg, jpegBox, png, type PdfImage } from "./assets.ts";
import { absoluteUrl, certificateUrl, contactDetails, keyNumbers, metaKeywords, proofLinks, type CvData } from "./data.ts";
import { sanitize } from "./text.ts";
import { aboutParagraphs, facts, featuredProjects, otherProjects, researchCards, services, statusView, titleOf, stackOf, blurbOf } from "../../src/layouts/ivory/content.ts";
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

/** Projects that get a full card with a screenshot, after the three featured ones. */
const EXTRA_CARDS = ["spherex-blink", "focusos", "toolforge", "nancy"];

// --------------------------------------------------------------------------
// Images, prepared before the document is built (sharp is async, PDFKit is not)

export interface PortfolioImages {
  portrait: PdfImage;
  frame: PdfImage;
  project: Map<string, PdfImage>;
  cert: Map<string, PdfImage>;
}

const CARD_IMG_H = 116;
const THUMB = { width: 150, height: 104 };

const cardImagePath = (p: ProjectItem): string | undefined => p.media?.screenshots?.[0] ?? p.media?.thumbnail;

export async function loadPortfolioImages(data: CvData): Promise<PortfolioImages> {
  const [portrait, frame] = await Promise.all([
    jpeg("/ivory/portrait.webp", { width: 760, quality: 84, grayscale: true, crop: { left: 70, top: 0, width: 685, height: 1100 } }),
    png("/frames/gold-ornate.webp", 700),
  ]);
  const project = new Map<string, PdfImage>();
  const cardIds = [...featuredProjects.map((p) => p.id), ...EXTRA_CARDS];
  await Promise.all(
    cardIds.map(async (id) => {
      const p = data.projects.find((x) => x.id === id);
      const path = p && cardImagePath(p);
      if (!p || !path) return;
      const contain = p.media?.thumbnailFit === "contain" && path === p.media.thumbnail;
      project.set(id, await jpegBox(path, { width: W - 28, height: CARD_IMG_H, fit: contain ? "contain" : "cover", background: contain ? C.panel : "#ffffff", position: "top", quality: 74 }));
    }),
  );
  const cert = new Map<string, PdfImage>();
  await Promise.all(
    data.certifications
      .filter((c) => c.thumb)
      .map(async (c) => {
        cert.set(c.id, await jpegBox(c.thumb as string, { ...THUMB, fit: "contain", background: C.panel, quality: 72, scale: 2.4 }));
      }),
  );
  return { portrait, frame, project, cert };
}

// --------------------------------------------------------------------------
// Small building blocks

/** Uppercase, letter-spaced label such as "RESEARCH". */
const label = (text: string, color = C.accent, size = 7.4): Run => ({ text: text.toUpperCase(), font: DM.bold, size, color, spacing: 1.8 });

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

/** Panel with a thin rule border and a short gold tick on top, around blocks built at (width - 2 * pad). */
function card(doc: PDF, built: Built, width: number, pad: number, make: (inner: Flow) => Block[]): Block {
  const inner = builder(doc, built, width - 2 * pad);
  const blocks = [inner.spacer(0), ...make(inner)];
  const h = sum(blocks) + 2 * pad;
  return {
    h,
    draw: (x, y) => {
      doc.save().rect(x, y, width, h).fill(C.panel).restore();
      doc.save().lineWidth(0.6).strokeColor(C.rule).rect(x + 0.3, y + 0.3, width - 0.6, h - 0.6).stroke().restore();
      doc.save().lineWidth(2).strokeColor(C.gold).moveTo(x + pad, y + 1).lineTo(x + pad + 34, y + 1).stroke().restore();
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

/** Rounded outline buttons with real links, wrapped over as many rows as needed. */
function pills(doc: PDF, width: number, links: Array<{ label: string; url: string }>): Block {
  const padX = 9;
  const h = 18;
  const gap = 6;
  const size = 6.9;
  doc.font(DM.bold).fontSize(size);
  const items = links.map((l) => ({ ...l, text: sanitize(l.label.toUpperCase()), w: doc.widthOfString(sanitize(l.label.toUpperCase()), { characterSpacing: 1 }) + 2 * padX }));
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
          doc.save().lineWidth(0.7).strokeColor(C.ink).roundedRect(cx, cy, it.w, h, 2).stroke().restore();
          doc.font(DM.bold).fontSize(size).fillColor(C.ink).text(it.text, cx + padX, cy + (h - size) / 2 - 0.6, { lineBreak: false, characterSpacing: 1 });
          doc.link(cx, cy, it.w, h, it.url);
          cx += it.w + gap;
        }
      });
    },
  };
}

/** Up to three numbers with captions under a hairline. */
function statRow(doc: PDF, width: number, stats: Array<{ value: string; label: string }>): Block {
  const items = stats.slice(0, 3);
  if (items.length === 0) return { h: 0, draw: () => {} };
  const cw = width / 3;
  const h = 46;
  return {
    h,
    draw: (x, y) => {
      doc.save().lineWidth(0.6).strokeColor(C.rule).moveTo(x, y + 0.3).lineTo(x + width, y + 0.3).stroke().restore();
      items.forEach((s, i) => {
        const cx = x + i * cw;
        doc.font(CORMORANT.medium).fontSize(19).fillColor(C.ink).text(sanitize(s.value), cx, y + 8, { width: cw - 10, lineBreak: false, ellipsis: true });
        doc.font(DM.regular).fontSize(6.9).fillColor(C.muted).text(sanitize(s.label), cx, y + 30, { width: cw - 12, height: 16, lineGap: 0.5, ellipsis: true });
      });
    },
  };
}

function image(doc: PDF, img: PdfImage | undefined, width: number, height: number): Block {
  if (!img) return { h: 0, draw: () => {} };
  return { h: height, draw: (x, y) => void doc.image(img.data, x, y, { width, height }) };
}

const bookmark = (doc: PDF, title: string): Block => ({ h: 0, draw: () => void doc.outline.addItem(sanitize(title)) });

/** Section opener: small label, large title with an italic accent word, a gold divider and one line of context. */
function sectionIntro(doc: PDF, f: Flow, tag: string, before: string, italic: string, after: string, intro?: string): Block[] {
  const title: Run[] = [{ text: before }, { text: italic, font: CORMORANT.italic, color: C.accent }, { text: after }];
  return [
    bookmark(doc, `${before}${italic}${after}`.trim()),
    f.spacer(4),
    f.text([label(tag)], { ...body, size: 7.4, align: "center" }),
    f.spacer(3),
    f.text(title, { font: CORMORANT.medium, size: 31, color: C.ink, lineHeight: 1.1, align: "center" }),
    f.spacer(8),
    {
      h: 2,
      draw: (x, y) => void doc.save().lineWidth(1.2).strokeColor(C.gold).moveTo(x + W / 2 - 18, y + 1).lineTo(x + W / 2 + 18, y + 1).stroke().restore(),
    },
    ...(intro ? [f.spacer(9), f.text(intro, { ...body, color: C.muted, align: "center", size: 9.3 })] : []),
    f.spacer(20),
  ];
}

/** Starts a new page unless this one is still empty. */
function freshPage(f: Flow): void {
  if (f.y > f.top + 0.5) f.newPage();
}

// --------------------------------------------------------------------------
// Cards

function projectCard(doc: PDF, built: Built, p: ProjectItem, images: PortfolioImages): Block {
  return card(doc, built, W, 14, (c) => {
    const status = p.status ? statusView[p.status].label : "";
    const meta = [status, p.team].filter(Boolean).join("  ·  ");
    const links = proofLinks(p).map((l) => ({ label: l.label, url: l.url }));
    return [
      image(doc, images.project.get(p.id), W - 28, CARD_IMG_H),
      ...(images.project.has(p.id) ? [c.spacer(11)] : []),
      c.text([label(meta || "Project")], { ...body, size: 7 }),
      c.spacer(2),
      c.text(titleOf(p), { font: CORMORANT.medium, size: 22, color: C.ink, lineHeight: 1.15 }),
      c.text(stackOf(p), { ...small, spacing: 0.3 }),
      c.spacer(6),
      c.text(blurbOf(p) === p.summary ? p.summary : p.summary, { ...body, size: 8.6 }),
      c.spacer(4),
      ...p.bullets.slice(0, 2).flatMap((b) => [c.bullet(b, { ...body, size: 8.1, color: C.text, lineHeight: 1.45 }, { glyph: "–", glyphColor: C.accent, indent: 10 }), c.spacer(1.5)]),
      c.spacer(6),
      statRow(doc, W - 28, p.stats ?? []),
      ...(p.stats?.length ? [c.spacer(8)] : []),
      ...(links.length ? [pills(doc, W - 28, links)] : []),
    ];
  });
}

function researchCard(doc: PDF, built: Built, r: ResearchCard): Block {
  return card(doc, built, W, 14, (c) => {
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
      c.text([label(r.eyebrow), { text: "   " }, label(r.status, C.muted)], { ...body, size: 7 }),
      c.spacer(4),
      c.text(r.title, { font: CORMORANT.medium, size: 19, color: C.ink, lineHeight: 1.15 }),
      c.spacer(3),
      c.text(r.authors ? authors : (r.stack ?? ""), { ...small, lineHeight: 1.45 }),
      c.spacer(6),
      c.text(r.summary.join(" "), { ...body, size: 8.6 }),
      c.spacer(4),
      ...r.highlights.slice(0, 2).flatMap((b) => [c.bullet(b, { ...body, size: 8, lineHeight: 1.45 }, { glyph: "–", glyphColor: C.accent, indent: 10 }), c.spacer(1.5)]),
      c.spacer(6),
      statRow(doc, W - 28, r.stats),
      ...(r.stats.length ? [c.spacer(6)] : []),
      c.text(r.keywords.map((k) => k).join("   ·   "), { ...small, size: 7.2 }),
      c.spacer(8),
      ...(links.length ? [pills(doc, W - 28, links)] : []),
    ];
  });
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

// --------------------------------------------------------------------------

export function buildPortfolio(data: CvData, images: PortfolioImages): Built {
  const { profile } = data;
  const site = profile.siteUrl;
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
  doc.font(DM.bold).fontSize(7.6).fillColor(C.accent).text("AI SYSTEMS BUILDER  ·  PORTFOLIO", MX + 36, 88.5, { lineBreak: false, characterSpacing: 2 });
  doc.font(CORMORANT.medium).fontSize(48).fillColor(C.ink);
  doc.text(sanitize(nameLines[0]), MX, 112, { lineBreak: false });
  doc.text(sanitize(nameLines[1]), MX, 160, { lineBreak: false });

  const coverFlow = new Flow({ doc, pager: built.pager, x: MX, width: 252, top: 226, bottom: 470, page: 1 });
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
    coverFlow.spacer(16),
    ...[
      ["Email", c.email.text, c.email.url],
      ["LinkedIn", c.linkedin.text, c.linkedin.url],
      ["GitHub", c.github.text, c.github.url],
      ["Website", c.site.text, c.site.url],
    ].flatMap(([k, t, u]) => [
      coverFlow.text([label(k, C.muted, 6.6), { text: "     " }, link(t, u, { font: DM.medium, color: C.ink, underline: true })], { ...body, size: 8.4, lineHeight: 1.5 }),
      coverFlow.spacer(3),
    ]),
  );

  // Portrait inside the ornate gold frame (frame drawn last so its flourishes sit over the photo corners)
  const fw = 232;
  const fh = (fw * images.frame.height) / images.frame.width;
  const fx = A4.width - MX - fw + 6;
  const fy = 62;
  const inX = fx + 28;
  const inY = fy + 30;
  const inW = fw - 56;
  const inH = fh - 60;
  doc.save().rect(inX, inY, inW, inH).clip();
  doc.image(images.portrait.data, inX, inY, { width: inW, height: inH });
  doc.restore();
  doc.image(images.frame.data, fx, fy, { width: fw, height: fh });

  // Headline numbers
  const stats = keyNumbers();
  const sy = 452;
  doc.save().lineWidth(0.7).strokeColor(C.ink).moveTo(MX, sy).lineTo(MX + W, sy).stroke().restore();
  doc.save().lineWidth(0.7).strokeColor(C.ink).moveTo(MX, sy + 58).lineTo(MX + W, sy + 58).stroke().restore();
  stats.forEach((s, i) => {
    const cw = W / stats.length;
    doc.font(CORMORANT.medium).fontSize(26).fillColor(C.ink).text(sanitize(s.value), MX + i * cw, sy + 10, { width: cw, align: "center", lineBreak: false });
    doc.font(DM.regular).fontSize(7).fillColor(C.muted).text(sanitize(s.label), MX + i * cw + 8, sy + 41, { width: cw - 16, align: "center", lineBreak: false });
  });

  // About
  const aboutFlow = new Flow({ doc, pager: built.pager, x: MX, width: W, top: 540, bottom: BOTTOM, page: 1 });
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
  const flow = new Flow({ doc, pager: built.pager, x: MX, width: W, top: TOP, bottom: BOTTOM, page: 1 });
  flow.newPage();
  flow.place(
    ...sectionIntro(doc, flow, "How I can help", "What I ", "do", "", "Four things I take from idea to something that runs."),
  );
  for (let i = 0; i < services.length; i += 2) {
    flow.place(
      columns(doc, built, W, 14, services.slice(i, i + 2).map((s) => (inner: Flow) => [
        inner.rule(C.ink, 0.8, 0, 9),
        inner.text(s.title, { font: CORMORANT.medium, size: 17, color: C.ink, lineHeight: 1.15 }),
        inner.spacer(5),
        inner.text(s.text, { ...body, size: 8.6, color: C.muted }),
      ])),
      flow.spacer(18),
    );
  }

  flow.place(flow.spacer(14), ...sectionIntro(doc, flow, "Selected work", "Things I've ", "built", "", "Each one links to its code, a live version or a film."));
  const cardProjects = [...featuredProjects, ...EXTRA_CARDS.map((id) => data.projects.find((p) => p.id === id)).filter((p): p is ProjectItem => Boolean(p))];
  cardProjects.forEach((p) => flow.place(projectCard(doc, built, p, images), flow.spacer(16)));

  // More projects
  const shown = new Set(cardProjects.map((p) => p.id));
  const rest = otherProjects.filter((p) => !shown.has(p.id));
  if (rest.length) {
    flow.hold(flow.spacer(6), bookmark(doc, "More projects"), flow.text([label("More projects")], { ...body, size: 7.4 }), flow.spacer(6), flow.rule(C.ink, 0.8, 0, 6));
    rest.forEach((p) => {
      const links = proofLinks(p);
      flow.place(
        flow.text(
          [
            { text: titleOf(p), font: CORMORANT.semibold, size: 13, color: C.ink },
            { text: `   ${blurbOf(p).replace(/\.+$/, "")}.`, font: DM.regular, size: 8.4, color: C.muted },
          ],
          { ...body, lineHeight: 1.4 },
        ),
        flow.spacer(2),
        flow.text(links.flatMap((l, i): Run[] => [...(i ? [{ text: "   ·   " }] : []), link(l.label, l.url, { color: C.accent, underline: true, font: DM.medium })]), { ...small, size: 7.6 }),
        flow.rule(C.rule, 0.5, 6, 6),
      );
    });
  }

  // ============================ Research ============================
  freshPage(flow);
  flow.place(...sectionIntro(doc, flow, "Research", "Papers and ", "ongoing", " research", "Where a paper is still under review, the manuscript is shared on request."));
  researchCards.forEach((r) => flow.place(researchCard(doc, built, r), flow.spacer(16)));

  // ============================ Experience ============================
  freshPage(flow);
  flow.place(...sectionIntro(doc, flow, "Experience", "Roles & ", "teams", ""));
  data.experience.forEach((e) => {
    const links = (e.links ?? []).map((l) => ({ label: l.label, url: absoluteUrl(l.url) }));
    flow.place(
      flow.dateLine(
        [{ text: e.role, font: CORMORANT.medium, size: 15.5, color: C.ink }],
        [{ text: e.dateRange.toUpperCase(), font: DM.bold, size: 6.9, color: C.accent, spacing: 1.2 }],
        { ...body, size: 15.5 },
        { ...body, size: 7, align: "right" },
      ),
      flow.text(
        [e.orgUrl ? link(e.org, e.orgUrl, { font: DM.medium, color: C.ink, underline: true }) : { text: e.org, font: DM.medium, color: C.ink }, { text: `   ·   ${e.location}`, color: C.muted }],
        { ...body, size: 8.4 },
      ),
      flow.spacer(5),
      ...e.bullets.slice(0, 2).flatMap((b) => [flow.bullet(b, { ...body, size: 8.4, lineHeight: 1.48 }, { glyph: "–", glyphColor: C.accent, indent: 10 }), flow.spacer(1.5)]),
      ...(links.length ? [flow.spacer(5), pills(doc, W, links)] : []),
      flow.rule(C.rule, 0.5, 9, 9),
    );
  });

  // ============================ Skills, education, honors ============================
  freshPage(flow);
  flow.place(...sectionIntro(doc, flow, "Skills", "Tools I ", "reach for", ""));
  flow.place(
    columns(doc, built, W, 18, data.skills.map((tier) => (inner: Flow) => [
      inner.text([label(tier.label)], { ...body, size: 7 }),
      inner.spacer(3),
      inner.text(tier.description, { font: CORMORANT.italic, size: 13, color: C.ink, lineHeight: 1.2 }),
      inner.spacer(5),
      inner.rule(C.ink, 0.7, 0, 6),
      ...tier.items.flatMap((it) => [inner.text(it, { ...body, size: 8.6, lineHeight: 1.4 }), inner.rule(C.rule, 0.4, 4, 4)]),
    ])),
    flow.spacer(22),
  );

  flow.place(
    columns(doc, built, W, 24, [
      (inner) => [
        inner.text([label("Education")], { ...body, size: 7 }),
        inner.spacer(6),
        ...data.education.flatMap((e) => [
          inner.text(e.url ? [link(e.institution, e.url, { font: CORMORANT.medium, size: 14.5, color: C.ink, underline: true })] : [{ text: e.institution, font: CORMORANT.medium, size: 14.5, color: C.ink }], { ...body, size: 14.5, lineHeight: 1.2 }),
          inner.text(e.degree, { ...body, size: 8.4 }),
          inner.text(`${e.dateRange}  ·  ${e.location}`, small),
          inner.spacer(10),
        ]),
        inner.text([label("Languages")], { ...body, size: 7 }),
        inner.spacer(4),
        inner.text(profile.languages.map((l) => `${l.name} (${l.level})`).join("  ·  "), { ...body, size: 8.6 }),
      ],
      (inner) => [
        inner.text([label("Honors")], { ...body, size: 7 }),
        inner.spacer(6),
        ...data.honors.flatMap((h) => [
          inner.text(h.url ? [link(h.name, h.url, { font: DM.medium, color: C.ink, underline: true })] : h.name, { ...body, size: 8.8, color: C.ink, lineHeight: 1.4 }),
          inner.text(h.year, { ...small, color: C.accent }),
          inner.spacer(7),
        ]),
      ],
    ]),
  );

  // ============================ Certificates ============================
  freshPage(flow);
  flow.place(...sectionIntro(doc, flow, "Certificates", "Proof, not just ", "claims", "", "Each thumbnail opens the certificate; verify links go to the issuer."));
  const certs = data.certifications.filter((x) => images.cert.has(x.id));
  const perRow = 3;
  for (let i = 0; i < certs.length; i += perRow) {
    const row = certs.slice(i, i + perRow);
    flow.place(
      columns(doc, built, W, 14, [...row, ...Array(perRow - row.length).fill(undefined)].map((cert: CertificationItem | undefined) => (inner: Flow) => {
        if (!cert) return [];
        const url = certificateUrl(cert);
        const verify = cert.verifyUrl;
        const thumb = images.cert.get(cert.id);
        const cw = (W - 28) / 3;
        const imgH = (cw * THUMB.height) / THUMB.width;
        const blk: Block = {
          h: imgH,
          draw: (x, y) => {
            if (!thumb) return;
            doc.image(thumb.data, x, y, { width: cw, height: imgH });
            doc.save().lineWidth(0.5).strokeColor(C.rule).rect(x, y, cw, imgH).stroke().restore();
            if (url) doc.link(x, y, cw, imgH, url);
          },
        };
        return [
          blk,
          inner.spacer(5),
          inner.text([label(cert.year ?? "", C.accent, 6.4)], { ...body, size: 6.4 }),
          inner.text(url ? [link(cert.name, url, { font: DM.medium, color: C.ink })] : cert.name, { ...body, size: 8, lineHeight: 1.35 }),
          inner.text([{ text: cert.issuer }, ...(verify ? [{ text: "  ·  " }, link("Verify", verify, { color: C.accent, underline: true })] : [])], { ...small, size: 7 }),
          inner.spacer(12),
        ];
      })),
    );
  }

  // ============================ QR code ============================
  freshPage(flow);
  const qrFrameW = 300;
  const qrFrameH = (qrFrameW * images.frame.height) / images.frame.width;
  flow.place(
    ...sectionIntro(doc, flow, "Interactive version", "See it ", "live", "", "The website has the demos, films and full project write-ups that a PDF cannot hold."),
    {
      h: qrFrameH + 8,
      draw: (x, y) => {
        const fx2 = x + (W - qrFrameW) / 2;
        const qs = 150;
        const qx = fx2 + (qrFrameW - qs) / 2;
        const qy = y + qrFrameH / 2 - qs / 2 - 14;
        drawQr(doc, site, qx, qy, qs);
        doc.save().lineWidth(0.6).strokeColor(C.rule).rect(qx, qy, qs, qs).stroke().restore();
        doc.link(qx, qy, qs, qs, site);
        doc.font(DM.bold).fontSize(7).fillColor(C.accent).text("SCAN TO OPEN THE WEBSITE", fx2, qy + qs + 13, { width: qrFrameW, align: "center", lineBreak: false, characterSpacing: 1.6 });
        doc.font(CORMORANT.medium).fontSize(13).fillColor(C.ink).text(sanitize(c.site.text), fx2, qy + qs + 29, { width: qrFrameW, align: "center", lineBreak: false, link: site, underline: true });
        doc.image(images.frame.data, fx2, y, { width: qrFrameW, height: qrFrameH });
      },
    },
  );

  // ============================ Footers ============================
  const total = built.pager.count;
  for (let i = 1; i < total; i += 1) {
    doc.switchToPage(i);
    doc.save().lineWidth(0.5).strokeColor(C.rule).moveTo(MX, A4.height - 44).lineTo(MX + W, A4.height - 44).stroke().restore();
    doc.font(DM.regular).fontSize(7).fillColor(C.muted);
    doc.text(sanitize(`${profile.name}  ·  Portfolio`), MX, A4.height - 36, { lineBreak: false, characterSpacing: 0.6 });
    doc.text(sanitize(c.site.text), MX, A4.height - 36, { width: W, align: "center", lineBreak: false, link: site });
    doc.text(`${i + 1} / ${total}`, MX, A4.height - 36, { width: W, align: "right", lineBreak: false });
  }

  doc.end();
  return built;
}
