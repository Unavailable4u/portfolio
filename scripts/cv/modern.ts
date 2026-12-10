/**
 * Modern: two columns echoing the website. A dark sidebar carries identity,
 * contact, languages, skills and honors; the main column carries the summary,
 * experience, projects and education. Accent #4CC9C0 on rules and labels.
 */
import { A4, Flow, createDocument, link, sectionHeading, type Block, type Built, type HeadingStyle, type PDF, type Run, type TextStyle } from "./kit.ts";
import { sanitize } from "./text.ts";
import { contactDetails, linkShown, metaKeywords, projectStat, proofLinks, project, statusLabel, taglineOf, type CvData } from "./data.ts";

const ACCENT = "#4CC9C0";
/** Accent darkened for text on white so labels stay legible in print. */
const ACCENT_INK = "#0F7F79";
const SIDEBAR_BG = "#0A0D12";
const SIDEBAR_TEXT = "#E6EDF3";
const SIDEBAR_MUTED = "#9AA7B4";
const INK = "#1B2027";
const BODY = "#2E343C";
const MUTED = "#4A545E";

const SIDEBAR_W = 178;
const SIDEBAR_PAD = 18;
const MAIN_X = SIDEBAR_W + 26;
const MAIN_RIGHT = 34;
const TOP = 36;
const BOTTOM = 34;

const PROJECT_IDS = ["minime", "fbebc", "medsophia", "minilocker"];
/** Each project opens with its summary (what it is); these are the supporting bullets (how it works), by index. */
const PROJECT_PICKS: Record<string, number[]> = { minime: [0], fbebc: [0], medsophia: [3], minilocker: [0] };
const MAX_EXPERIENCE_BULLETS = 3;
/** Roles that show fewer bullets so the CV stays at two pages. */
const EXPERIENCE_BULLET_LIMIT: Record<string, number> = { "Next Inc.": 2, "International MUN": 1, CodeAlpha: 2, "Pledge A Smile Foundation": 1 };
/** Shown compactly (title, stack and links) so every project can be checked. */
const MORE_PROJECT_IDS = ["focusos", "spherex-blink", "toolforge", "nancy", "meeting-loss", "xai-startup-screening"];
/** Titles and links only. */
const SMALL_PROJECT_IDS = ["next-inc-immersive", "next-inc-website", "credit-scoring", "handwriting", "discord-uploader"];

/** Four numbers from the project data, shown as tiles under the summary. */
function keyNumbers(): Array<{ value: string; label: string }> {
  const compact = (v: string) => v.replace(/\s*\/\s*/, "/");
  return [
    { value: projectStat("minime", "agent modules"), label: "agent modules, MiniMe" },
    { value: projectStat("minime", "tests"), label: "tests, MiniMe" },
    { value: projectStat("fbebc", "admission gates"), label: "admission gates, FBEBC" },
    { value: compact(projectStat("spherex-blink", "known-asteroid frames found")), label: "asteroid frames found, SPHEREx" },
  ];
}

/** A row of tiles: big number, small caption, accent bar on top. */
function statStrip(doc: PDF, flow: Flow, items: Array<{ value: string; label: string }>): Block {
  const gap = 7;
  const w = (flow.width - gap * (items.length - 1)) / items.length;
  const h = 43;
  return {
    h,
    draw: (x, y) => {
      items.forEach((it, i) => {
        const cx = x + i * (w + gap);
        doc.save().rect(cx, y, w, h).fill("#F0F7F7").restore();
        doc.save().rect(cx, y, w, 2).fill(ACCENT).restore();
        doc.font("Helvetica-Bold").fontSize(15).fillColor(ACCENT_INK).text(sanitize(it.value), cx + 6, y + 7, { lineBreak: false });
        doc.font("Courier").fontSize(6.1).fillColor(MUTED).text(sanitize(it.label.toUpperCase()), cx + 6, y + 26, { width: w - 10, lineGap: 1.1 });
      });
    },
  };
}

/** "Film youtu.be/abc" style items, every address clickable and underlined. */
function linkItemsOf(links: { label: string; url: string }[], mutedColor: string, linkColor: string): Run[][] {
  return links.map((l) => {
    const { label, shown } = linkShown(l);
    const base = { font: "Courier", size: 7.6 };
    return shown
      ? [{ text: `${label} `, ...base, color: mutedColor }, link(shown, l.url, { ...base, color: linkColor, underline: true })]
      : [link(label, l.url, { ...base, color: linkColor, underline: true })];
  });
}

/** The first sentence in bold ink, so the summary opens with a line a reader can take in at a glance. */
function summaryRuns(text: string): Run[] {
  const m = /^(.+?\.)\s+(.+)$/s.exec(text.trim());
  return m ? [{ text: `${m[1]} `, font: "Helvetica-Bold", color: INK }, { text: m[2] }] : [{ text }];
}

/** "github  ·  film  ·  case study": short clickable labels on one line, for places where printed addresses would not fit. */
function labelRuns(links: { label: string; url: string }[]): Run[] {
  const base = { font: "Courier", size: 7.4 };
  const runs: Run[] = [];
  links.forEach((l, i) => {
    if (i > 0) runs.push({ text: "  ·  ", ...base, color: MUTED });
    runs.push(link(l.label.toLowerCase(), l.url, { ...base, color: ACCENT_INK, underline: true }));
  });
  return runs;
}

const sans = (size: number, color = BODY): TextStyle => ({ font: "Helvetica", size, color, lineHeight: 1.38 });

const mainHeading: HeadingStyle = {
  font: "Courier-Bold",
  size: 8.5,
  color: ACCENT_INK,
  spacing: 1.6,
  uppercase: true,
  before: 12,
  gap: 3,
  after: 6,
  rule: { color: ACCENT, thickness: 1 },
};

export function buildModern(data: CvData): Built {
  const { profile } = data;
  const built = createDocument(
    {
      title: `${profile.name} - Curriculum Vitae`,
      author: profile.name,
      subject: `${profile.title}. Curriculum vitae (modern).`,
      keywords: metaKeywords,
    },
    (page) => {
      // Every page gets the dark sidebar band so continuation pages stay consistent.
      const { doc } = built;
      doc.save().rect(0, 0, SIDEBAR_W, A4.height).fill(SIDEBAR_BG).restore();
      if (page > 1) {
        // Running header on continuation pages.
        doc.font("Helvetica-Bold").fontSize(11).fillColor("#FFFFFF");
        doc.text(sanitize(profile.name), SIDEBAR_PAD, TOP, { lineBreak: false });
        doc.font("Courier-Bold").fontSize(7).fillColor(ACCENT);
        doc.text("CURRICULUM VITAE", SIDEBAR_PAD, TOP + 16, { lineBreak: false, characterSpacing: 1.2 });
      }
    },
  );
  built.pager.add();

  // ---------------- Sidebar ----------------
  const side = new Flow({
    doc: built.doc,
    pager: built.pager,
    x: SIDEBAR_PAD,
    width: SIDEBAR_W - 2 * SIDEBAR_PAD,
    top: TOP,
    bottom: A4.height - BOTTOM,
    noBreak: "Sidebar",
  });
  const label = (t: string): Block[] => [
    side.spacer(13),
    side.text(t.toUpperCase(), { font: "Courier-Bold", size: 7.5, color: ACCENT, spacing: 1.4, lineHeight: 1.2 }),
    side.rule(ACCENT, 0.6, 2, 5),
  ];
  const sideText = sans(8.4, SIDEBAR_TEXT);
  const c = contactDetails(profile);

  const contactRow = (name: string, value: Run): Block[] => [
    side.text(name.toUpperCase(), { font: "Courier-Bold", size: 6.6, color: SIDEBAR_MUTED, spacing: 1.2, lineHeight: 1.2 }),
    side.text([value], { ...sideText, lineHeight: 1.3 }),
    side.spacer(4.5),
  ];

  side.place(
    side.text(profile.name, { font: "Helvetica-Bold", size: 18, color: "#FFFFFF", lineHeight: 1.18 }),
    side.spacer(7),
    side.text(profile.headline, { ...sans(8.6, SIDEBAR_TEXT), lineHeight: 1.4 }),
    side.spacer(5),
    side.text(profile.availability, { font: "Courier-Bold", size: 7, color: ACCENT, lineHeight: 1.35 }),
  );
  side.place(
    ...label("Contact"),
    ...contactRow("Location", { text: c.location }),
    ...(c.phone ? contactRow("Phone", { text: c.phone }) : []),
    ...contactRow("Email", link(c.email.text, c.email.url)),
    ...contactRow("LinkedIn", link(c.linkedin.text, c.linkedin.url)),
    ...contactRow("GitHub", link(c.github.text, c.github.url)),
    ...contactRow("Web", link(c.site.text, c.site.url)),
  );
  side.place(
    ...label("Languages"),
    ...profile.languages.flatMap((l) => [
      side.text([{ text: l.name, font: "Helvetica-Bold" }, { text: `  ${l.level}`, color: SIDEBAR_MUTED }], sideText),
    ]),
  );
  for (const tier of data.skills) {
    side.place(
      ...label(tier.label),
      side.items(
        tier.items.map((it) => [{ text: it }]),
        { text: "  ·  ", color: ACCENT, font: "Helvetica-Bold" },
        { ...sideText, lineHeight: 1.5 },
      ),
    );
  }
  side.place(
    ...label("Honors"),
    ...data.honors.flatMap((h) => [
      side.text([h.url ? link(h.name, h.url, { color: SIDEBAR_TEXT, underline: true }) : { text: h.name }], { ...sideText, lineHeight: 1.32 }),
      side.text(h.year, { font: "Courier-Bold", size: 7, color: ACCENT, lineHeight: 1.4 }),
      side.spacer(5),
    ]),
  );

  // ---------------- Main column ----------------
  const main = new Flow({
    doc: built.doc,
    pager: built.pager,
    x: MAIN_X,
    width: A4.width - MAIN_X - MAIN_RIGHT,
    top: TOP,
    bottom: A4.height - BOTTOM,
  });
  const body = sans(8.8);
  const meta: TextStyle = { font: "Helvetica", size: 8, color: MUTED, lineHeight: 1.35 };
  const mono: TextStyle = { font: "Courier", size: 7.6, color: MUTED, lineHeight: 1.35 };
  const itemTitle: TextStyle = { font: "Helvetica-Bold", size: 10, color: INK, lineHeight: 1.3 };

  main.place(
    main.text("Summary".toUpperCase(), { font: "Courier-Bold", size: 8.5, color: ACCENT_INK, spacing: 1.6, lineHeight: 1.15 }),
    main.rule(ACCENT, 1, 3, 6),
    main.text(summaryRuns(profile.summary), { ...body, size: 9.2, lineHeight: 1.45 }),
    main.spacer(8),
    statStrip(built.doc, main, keyNumbers()),
  );

  // Experience
  main.hold(...sectionHeading(main, "Experience", mainHeading));
  data.experience.forEach((e, i) => {
    const n = Math.min(EXPERIENCE_BULLET_LIMIT[e.org] ?? MAX_EXPERIENCE_BULLETS, e.bullets.length);
    const bullets = e.bullets.slice(0, n).map((b) => main.bullet(b, body, { glyph: "–", glyphColor: ACCENT_INK, glyphFont: "Helvetica-Bold" }));
    const org: Run[] = [
      e.orgUrl ? link(e.org, e.orgUrl, { font: "Helvetica-Bold", color: BODY }) : { text: e.org, font: "Helvetica-Bold", color: BODY },
      { text: `  ·  ${e.location}` },
    ];
    main.placeKeep(
      [
        ...(i > 0 ? [main.spacer(8)] : []),
        main.text(e.role, itemTitle),
        main.dateLine(org, [{ text: e.dateRange }], meta, mono),
        main.spacer(2.5),
        bullets[0],
      ],
      [
        ...bullets.slice(1),
        ...(e.links?.length && e.org !== "MedSophia Maa42" ? [main.spacer(2), main.items(linkItemsOf(e.links, MUTED, ACCENT_INK), { text: "   ", font: "Courier", size: 7.6 }, mono)] : []),
      ],
    );
  });

  // Projects
  main.hold(...sectionHeading(main, "Projects", mainHeading));
  PROJECT_IDS.forEach((id, i) => {
    const p = project(id);
    const bullets = (PROJECT_PICKS[id] ?? [0]).map((k) =>
      main.bullet(p.bullets[k], body, { glyph: "–", glyphColor: ACCENT_INK, glyphFont: "Helvetica-Bold" }),
    );
    const status = statusLabel(p.status);
    const links = proofLinks(p);
    main.placeKeep(
      [
        ...(i > 0 ? [main.spacer(8)] : []),
        main.dateLine(
          [proofLinks(p)[0] ? link(p.title, proofLinks(p)[0].url, { font: "Helvetica-Bold", color: INK, underline: true }) : { text: p.title, font: "Helvetica-Bold", color: INK }],
          status ? [{ text: status.toUpperCase(), spacing: 0.8 }] : [],
          itemTitle,
          { ...mono, size: 6.8, font: "Courier-Bold" },
        ),
        main.text([p.stack, p.team].filter(Boolean).join("  |  "), meta),
        main.spacer(2.5),
        main.text(p.summary, body),
        main.spacer(2),
        bullets[0],
      ],
      [
        ...bullets.slice(1),
        ...(links.length ? [main.spacer(2), main.text(labelRuns(links), mono)] : []),
      ],
    );
  });

  // More projects: what each is, with its links as short clickable labels.
  main.place(main.spacer(9), main.text("MORE PROJECTS", { font: "Courier-Bold", size: 7.4, color: ACCENT_INK, spacing: 1.2, lineHeight: 1.3 }), main.spacer(3));
  MORE_PROJECT_IDS.forEach((id, i) => {
    const p = project(id);
    const links = proofLinks(p);
    const tag = taglineOf(p).replace(/\.+$/, "");
    const runs: Run[] = [
      links[0] ? link(p.title, links[0].url, { font: "Helvetica-Bold", color: INK, underline: true }) : { text: p.title, font: "Helvetica-Bold", color: INK },
      ...(p.team ? [{ text: ` (${p.team})`, color: MUTED }] : []),
      { text: `. ${tag}${/[?!]$/.test(tag) ? "" : "."} ` },
    ];
    links.forEach((l, k) => {
      if (k > 0) runs.push({ text: ", ", color: MUTED });
      else runs.push({ text: "[", color: MUTED });
      runs.push(link(l.label.toLowerCase(), l.url, { color: ACCENT_INK, underline: true }));
    });
    if (links.length) runs.push({ text: "]", color: MUTED });
    main.place(...(i > 0 ? [main.spacer(3.5)] : []), main.text(runs, { ...body, size: 8.4, lineHeight: 1.4 }));
  });

  // Smaller builds: titles and links only.
  const smallRuns: Run[] = [];
  SMALL_PROJECT_IDS.forEach((id, i) => {
    const p = project(id);
    const links = proofLinks(p);
    if (i > 0) smallRuns.push({ text: "   ·   " });
    smallRuns.push(links[0] ? link(p.title, links[0].url, { font: "Helvetica-Bold", color: INK, underline: true }) : { text: p.title, font: "Helvetica-Bold", color: INK });
    smallRuns.push({ text: " (", color: MUTED });
    links.forEach((l, k) => {
      if (k > 0) smallRuns.push({ text: ", ", color: MUTED });
      smallRuns.push(link(l.label.toLowerCase(), l.url, { color: ACCENT_INK, underline: true }));
    });
    smallRuns.push({ text: ")", color: MUTED });
  });
  main.place(
    main.spacer(8),
    main.text("SMALLER BUILDS", { font: "Courier-Bold", size: 7.4, color: ACCENT_INK, spacing: 1.2, lineHeight: 1.3 }),
    main.spacer(2),
    main.text(smallRuns, { ...body, size: 8.4, lineHeight: 1.5 }),
  );

  // Education
  main.hold(...sectionHeading(main, "Education", mainHeading));
  data.education.forEach((e, i) => {
    main.place(
      ...(i > 0 ? [main.spacer(7)] : []),
      main.text(e.degree, itemTitle),
      main.dateLine(
        [e.url ? link(e.institution, e.url, { color: BODY, underline: true }) : { text: e.institution }, { text: `  ·  ${e.location}` }],
        [{ text: e.dateRange }],
        meta,
        mono,
      ),
    );
  });

  built.doc.end();
  return built;
}
