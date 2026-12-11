/**
 * Signature: the one to send by default, and the full version of the CV. It is typeset to look like a LaTeX
 * document: Computer Modern (the LaTeX default) embedded from the `computer-modern` package, justified text,
 * small-caps section headings with a hairline rule, a centred header, and plain page numbers.
 *
 * Black only: no accent colour and no greys, so it prints and photocopies the same everywhere. Links are marked
 * with an underline instead of colour. The text is real and selectable (single column, ATS-friendly) and every
 * proof link is clickable. No page limit apart from the sanity cap in generate-cv.ts.
 */
import { A4, Flow, createDocument, link, type Block, type Built, type PDF, type Run, type TextStyle } from "./kit.ts";
import { CM, registerComputerModern } from "./fonts.ts";
import { certificateUrl, contactDetails, keyNumbers, metaKeywords, proofLinks, project, taglineOf, type CvData } from "./data.ts";
import { sanitize } from "./text.ts";
import { linkRuns } from "./links.ts";

const INK = "#000000";
const MARGIN_X = 56;
const MARGIN_TOP = 52;
const MARGIN_BOTTOM = 64;

const body: TextStyle = { font: CM.regular, size: 10.2, color: INK, lineHeight: 1.27, align: "justify" };
/** For lines that must never be stretched (titles, dates, address lines). */
const plain: TextStyle = { ...body, align: "left" };
const small: TextStyle = { ...body, size: 9.2, lineHeight: 1.25 };
const bold: TextStyle = { ...plain, font: CM.bold };
const italic: TextStyle = { ...plain, font: CM.italic };
const bulletStyle: TextStyle = { ...body, size: 9.8, lineHeight: 1.26 };
const bulletOpts = { glyph: "•", indent: 11, left: 9 };

/** A hyperlink is underlined; there is no colour to mark it with. */
const ul = (text: string, url: string, extra: Omit<Run, "text" | "link"> = {}): Run => link(text, url, { underline: true, color: INK, ...extra });

/**
 * LaTeX's \scshape: capitals keep their size, lowercase letters become smaller capitals.
 * `big` is the size of the capitals; the small capitals are 80% of it.
 */
function smallCaps(text: string, big: number, font: string = CM.regular, spacing = 0): Run[] {
  const runs: Run[] = [];
  const small = big * 0.8;
  let cur = "";
  let curSize = big;
  const flush = () => {
    if (cur) runs.push({ text: cur, size: curSize, font, color: INK, spacing });
    cur = "";
  };
  for (const ch of text) {
    const lower = ch !== ch.toUpperCase();
    const size = lower ? small : big;
    if (size !== curSize) {
      flush();
      curSize = size;
    }
    cur += lower ? ch.toUpperCase() : ch;
  }
  flush();
  return runs;
}

/** \section: small-caps heading with a thin rule under it. Kept together with whatever follows. */
function section(flow: Flow, label: string): Block[] {
  return [flow.spacer(12), flow.text(smallCaps(label, 13.5), { ...plain, size: 13.5, lineHeight: 1.15 }), flow.rule(INK, 0.5, 2.5, 5)];
}

/** Projects shown in full: what it is, how it works (every bullet), and every link. The number is how many bullets. */
const FULL_PROJECTS: Array<[id: string, bullets: number]> = [
  ["minime", 5],
  ["medsophia", 4],
  ["minilocker", 5],
  ["spherex-blink", 4],
  ["focusos", 3],
  ["toolforge", 3],
  ["nancy", 3],
];
/** Research projects that have no paper of their own. The XAI study sits under its paper. */
const RESEARCH_PROJECTS: Array<[id: string, bullets: number]> = [
  ["fbebc", 4],
  ["meeting-loss", 2],
];
/** One entry each: what it is, then its links. */
const ADDITIONAL_PROJECTS = ["next-inc-immersive", "next-inc-website", "credit-scoring", "handwriting", "discord-uploader"];

/** The first sentence in bold, so the profile opens with a line a reader can take in at a glance. */
function summaryRuns(text: string): Run[] {
  const m = /^(.+?\.)\s+(.+)$/s.exec(text.trim());
  return m ? [{ text: `${m[1]} `, font: CM.bold }, { text: m[2] }] : [{ text }];
}

/** Four headline numbers in a ruled strip, like a small booktabs table. */
function statTable(doc: PDF, flow: Flow, items: Array<{ value: string; label: string }>): Block {
  const colW = flow.width / items.length;
  const h = 50;
  return {
    h,
    draw: (x, y) => {
      doc.save().lineWidth(0.9).strokeColor(INK).moveTo(x, y + 0.45).lineTo(x + flow.width, y + 0.45).stroke().restore();
      doc.save().lineWidth(0.9).strokeColor(INK).moveTo(x, y + h - 0.45).lineTo(x + flow.width, y + h - 0.45).stroke().restore();
      items.forEach((it, i) => {
        const cx = x + i * colW;
        doc.font(CM.bold).fontSize(15).fillColor(INK).text(sanitize(it.value), cx, y + 6, { width: colW, align: "center", lineBreak: false });
        doc.font(CM.italic).fontSize(8.4).fillColor(INK).text(sanitize(it.label), cx + 8, y + 26, { width: colW - 16, align: "center", lineGap: 0.5 });
      });
    },
  };
}

export function buildSignature(data: CvData): Built {
  const { profile } = data;
  const built = createDocument({
    title: `${profile.name} - Curriculum Vitae`,
    author: profile.name,
    subject: `${profile.title}. Curriculum vitae.`,
    keywords: metaKeywords,
  });
  registerComputerModern(built.doc);
  built.pager.add();

  const flow = new Flow({
    doc: built.doc,
    pager: built.pager,
    x: MARGIN_X,
    width: A4.width - 2 * MARGIN_X,
    top: MARGIN_TOP,
    bottom: A4.height - MARGIN_BOTTOM,
  });

  // ---- Header: name in small caps, role in italics, contact details centred ----
  const c = contactDetails(profile);
  const contact: Run[][] = [
    [{ text: c.location }],
    ...(c.phone ? [[{ text: c.phone }]] : []),
    [ul(c.email.text, c.email.url)],
    [ul(c.linkedin.text, c.linkedin.url)],
    [ul(c.github.text, c.github.url)],
    [ul(c.site.text, c.site.url)],
  ];
  flow.place(
    flow.text(smallCaps(profile.name, 28), { ...plain, size: 28, align: "center", lineHeight: 1.12 }),
    flow.spacer(5),
    flow.text(profile.title, { ...italic, size: 11.5, align: "center", lineHeight: 1.2 }),
    flow.spacer(6),
    flow.items(contact, { text: "  |  ", color: INK }, { ...plain, size: 9.4, align: "center", lineHeight: 1.4 }),
  );

  // ---- Profile and headline numbers ----
  flow.place(
    ...section(flow, "Profile"),
    flow.text(summaryRuns(profile.summary), { ...body, size: 10.4, lineHeight: 1.32 }),
    flow.spacer(8),
    statTable(built.doc, flow, keyNumbers()),
  );

  // ---- Experience ----
  flow.hold(...section(flow, "Experience"));
  data.experience.forEach((e, i) => {
    const bullets: Block[] = e.bullets.map((b) => flow.bullet(b, bulletStyle, bulletOpts));
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(8)] : []),
        flow.dateLine([{ text: e.role }], [{ text: e.dateRange }], { ...bold, size: 10.6 }, plain),
        flow.dateLine([e.orgUrl ? ul(e.org, e.orgUrl, { font: CM.italic }) : { text: e.org, font: CM.italic }], [{ text: e.location, font: CM.italic }], italic, italic),
        flow.spacer(2),
        ...bullets.slice(0, 1),
      ],
      [
        ...bullets.slice(1).flatMap((b) => [flow.spacer(1.2), b]),
        ...(e.links?.length ? [flow.spacer(2.5), flow.text([{ text: "Links: ", font: CM.italic }, ...linkRuns(e.links, 9)], { ...small, align: "left", lineHeight: 1.3 })] : []),
      ],
    );
  });

  // ---- Projects ----
  flow.hold(...section(flow, "Selected Projects"));
  FULL_PROJECTS.forEach(([id, n], i) => projectEntry(flow, id, n, i > 0 ? 8 : 0));

  flow.place(flow.spacer(9), flow.text("More projects", { ...bold, font: CM.boldItalic }), flow.spacer(2.5));
  ADDITIONAL_PROJECTS.forEach((id, k) => {
    const p = project(id);
    const links = proofLinks(p);
    const first = links[0];
    flow.placeKeep(
      [
        ...(k > 0 ? [flow.spacer(4)] : []),
        flow.text(
          [
            first ? ul(p.title, first.url, { font: CM.bold }) : { text: p.title, font: CM.bold },
            ...(p.team ? [{ text: `  (${p.team})`, font: CM.italic } as Run] : []),
            { text: `.  ${taglineOf(p).replace(/\.+$/, "")}.` },
          ],
          { ...body, size: 9.8 },
        ),
      ],
      [flow.text(linkRuns(links, 9), { ...small, align: "left" })],
    );
  });

  // ---- Research ----
  flow.hold(...section(flow, "Research"));
  data.research.forEach((r, i) => {
    const authorRuns: Run[] = [];
    r.authors.forEach((a, k) => {
      authorRuns.push(a === r.highlightAuthor ? { text: a, font: CM.bold } : { text: a });
      if (k < r.authors.length - 1) authorRuns.push({ text: ", " });
    });
    const mail = r.links?.find((l) => l.kind === "mail");
    const open = r.links?.find((l) => l.kind === "paper");
    const access = mail ? ul("Request the manuscript", mail.url, { size: 9.2 }) : open ? ul(open.label, open.url, { size: 9.2 }) : undefined;
    const code = r.links?.find((l) => l.kind === "github");
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(7)] : []),
        flow.text([{ text: r.title, font: CM.bold }], { ...body, align: "left" }),
        flow.text(authorRuns, { ...small, align: "left" }),
      ],
      [
        flow.text(
          [
            { text: `${[r.venue, r.statusNote].filter(Boolean).join(". ").replace(/\.?$/, ".")}  `, font: CM.italic, size: 9.2 },
            ...(access ? [access] : []),
            ...(code ? [{ text: "   ·   ", size: 9.2 } as Run, ul(code.label, code.url, { size: 9.2 })] : []),
          ],
          { ...small, align: "left" },
        ),
      ],
    );
  });
  RESEARCH_PROJECTS.forEach(([id, n]) => projectEntry(flow, id, n, 7));

  // ---- Education ----
  flow.hold(...section(flow, "Education"));
  data.education.forEach((e, i) => {
    flow.place(
      ...(i > 0 ? [flow.spacer(5)] : []),
      flow.dateLine([e.url ? ul(e.institution, e.url, { font: CM.bold }) : { text: e.institution, font: CM.bold }], [{ text: e.dateRange }], plain, plain),
      flow.dateLine([{ text: e.degree, font: CM.italic }], [{ text: e.location, font: CM.italic }], italic, italic),
    );
  });

  // ---- Honors & Certifications ----
  flow.hold(...section(flow, "Honors & Certifications"));
  const honorBlocks = data.honors.flatMap((h, i) => [...(i > 0 ? [flow.spacer(2)] : []), flow.dateLine([h.url ? ul(h.name, h.url) : { text: h.name }], [{ text: h.year }], plain, plain)]);
  flow.placeKeep([honorBlocks[0]], honorBlocks.slice(1));
  const creds = data.certifications.filter((x) => x.category === "credential");
  const credRuns: Run[] = [{ text: "Certifications: ", font: CM.bold }];
  creds.forEach((x, i) => {
    const bits = [x.issuer, x.year].filter(Boolean).join(", ");
    const url = certificateUrl(x);
    credRuns.push(url ? ul(x.name, url) : { text: x.name }, { text: ` (${bits})${i < creds.length - 1 ? "; " : "."}` });
  });
  flow.place(flow.spacer(5), flow.text(credRuns, { ...body, lineHeight: 1.32 }));

  // ---- Skills ----
  flow.place(
    ...section(flow, "Skills"),
    ...data.skills.flatMap((tier) => [flow.text([{ text: `${tier.label}: `, font: CM.bold }, { text: tier.items.join(", ") }], { ...body, lineHeight: 1.36 }), flow.spacer(1.5)]),
    flow.spacer(1),
    flow.text([{ text: "Spoken languages: ", font: CM.bold }, { text: profile.languages.map((l) => `${l.name} (${l.level})`).join(", ") }], plain),
  );

  // ---- Page numbers, plain and centred, as in a LaTeX article ----
  const total = built.pager.count;
  for (let i = 0; i < total; i += 1) {
    built.doc.switchToPage(i);
    built.doc.font(CM.regular).fontSize(10).fillColor(INK);
    built.doc.text(String(i + 1), 0, A4.height - 38, { width: A4.width, align: "center", lineBreak: false });
  }

  built.doc.end();
  return built;
}

/**
 * Title and status, stack, what it is, how it works, then every link. The title, stack, summary and first bullet
 * stay together; the remaining bullets and the links can flow onto the next page.
 */
function projectEntry(flow: Flow, id: string, bulletCount: number, gapBefore = 0): void {
  const p = project(id);
  const gh = proofLinks(p)[0];
  const status = p.statusNote ?? (p.status ? p.status.replace("-", " ") : "");
  const bullets = p.bullets.slice(0, bulletCount).map((b) => flow.bullet(b, bulletStyle, bulletOpts));
  flow.placeKeep(
    [
      ...(gapBefore ? [flow.spacer(gapBefore)] : []),
      flow.dateLine(
        [gh ? ul(p.title, gh.url, { font: CM.bold, size: 10.6 }) : { text: p.title, font: CM.bold, size: 10.6 }],
        [{ text: [status, p.team].filter(Boolean).join("  |  "), font: CM.italic }],
        plain,
        { ...italic, size: 9.4 },
      ),
      flow.text(p.stack, { ...italic, size: 9.4, lineHeight: 1.25 }),
      flow.spacer(1.5),
      flow.text(p.summary, body),
      flow.spacer(2),
      ...bullets.slice(0, 1),
    ],
    [
      ...bullets.slice(1).flatMap((b) => [flow.spacer(1.2), b]),
      ...(proofLinks(p).length ? [flow.spacer(2.5), flow.text(linkRuns(proofLinks(p), 9), { ...small, align: "left" })] : []),
    ],
  );
}
