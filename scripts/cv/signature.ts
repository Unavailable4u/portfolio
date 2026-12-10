/**
 * Signature: the one to send by default. A single column with real, selectable
 * text (so applicant-tracking systems read it cleanly), one accent colour, and no
 * page limit: every project is explained, every proof link is printed and clickable.
 */
import { A4, Flow, createDocument, link, sectionHeading, type Block, type Built, type HeadingStyle, type Run, type TextStyle } from "./kit.ts";
import { certificateUrl, contactDetails, keyNumbers, metaKeywords, proofLinks, project, taglineOf, type CvData } from "./data.ts";
import { linkRuns, ul } from "./links.ts";

const ACCENT = "#0F7F79";
const INK = "#1B2027";
const BODY = "#2E343C";
const MUTED = "#55606B";
const MARGIN_X = 48;
const MARGIN_TOP = 44;
const MARGIN_BOTTOM = 44;

const body: TextStyle = { font: "Helvetica", size: 9.3, color: BODY, lineHeight: 1.38 };
const small: TextStyle = { ...body, size: 8.6 };
const bold: TextStyle = { ...body, font: "Helvetica-Bold", color: INK };
const meta: TextStyle = { ...body, font: "Helvetica-Oblique", size: 8.6, color: MUTED };
const bulletStyle: TextStyle = { ...body, lineHeight: 1.36 };
const bulletOpts = { glyph: "•", glyphColor: ACCENT, glyphFont: "Helvetica-Bold" };

const heading: HeadingStyle = {
  font: "Helvetica-Bold",
  size: 9.6,
  color: ACCENT,
  spacing: 1.5,
  uppercase: true,
  before: 12,
  gap: 2,
  after: 5,
  rule: { color: ACCENT, thickness: 0.8 },
};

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
  return m ? [{ text: `${m[1]} `, font: "Helvetica-Bold", color: INK }, { text: m[2] }] : [{ text }];
}

export function buildSignature(data: CvData): Built {
  const { profile } = data;
  const built = createDocument({
    title: `${profile.name} - Curriculum Vitae`,
    author: profile.name,
    subject: `${profile.title}. Curriculum vitae.`,
    keywords: metaKeywords,
  });
  built.pager.add();

  const flow = new Flow({
    doc: built.doc,
    pager: built.pager,
    x: MARGIN_X,
    width: A4.width - 2 * MARGIN_X,
    top: MARGIN_TOP,
    bottom: A4.height - MARGIN_BOTTOM,
  });

  // ---- Header ----
  const c = contactDetails(profile);
  const contact: Run[][] = [
    [{ text: c.location }],
    ...(c.phone ? [[{ text: c.phone }]] : []),
    [link(c.email.text, c.email.url, { color: ACCENT })],
    [link(c.linkedin.text, c.linkedin.url, { color: ACCENT })],
    [link(c.github.text, c.github.url, { color: ACCENT })],
    [link(c.site.text, c.site.url, { color: ACCENT })],
  ];
  flow.place(
    flow.text(profile.name, { font: "Helvetica-Bold", size: 26, color: INK, lineHeight: 1.1 }),
    flow.spacer(3),
    flow.text(profile.title, { font: "Helvetica-Bold", size: 11, color: ACCENT, lineHeight: 1.2 }),
    flow.spacer(5),
    flow.items(contact, { text: "   |   ", color: MUTED }, { ...body, size: 8.8 }),
    flow.rule(ACCENT, 1.6, 7, 2),
  );

  // ---- Profile and headline numbers ----
  flow.place(
    ...sectionHeading(flow, "Profile", heading),
    flow.text(summaryRuns(profile.summary), { ...body, size: 9.6, lineHeight: 1.45 }),
    flow.spacer(6),
    flow.text(
      keyNumbers().flatMap((k, i): Run[] => [
        ...(i > 0 ? [{ text: "   |   ", size: 9, color: "#B7BEC6" } as Run] : []),
        { text: k.value, font: "Helvetica-Bold", size: 12, color: ACCENT },
        { text: ` ${k.label}`, size: 8.4, color: MUTED },
      ]),
      { ...body, lineHeight: 1.5 },
    ),
  );

  // ---- Experience ----
  flow.hold(...sectionHeading(flow, "Experience", heading));
  data.experience.forEach((e, i) => {
    const bullets: Block[] = e.bullets.map((b) => flow.bullet(b, bulletStyle, bulletOpts));
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(7)] : []),
        flow.dateLine([{ text: e.role }], [{ text: e.dateRange }], { ...bold, size: 10.2 }, { ...body, color: MUTED }),
        flow.dateLine([e.orgUrl ? ul(e.org, e.orgUrl, { color: ACCENT, font: "Helvetica-Bold" }) : { text: e.org, font: "Helvetica-Bold", color: ACCENT }], [{ text: e.location }], body, meta),
        flow.spacer(1.5),
        ...bullets.slice(0, 1),
      ],
      [
        ...bullets.slice(1),
        ...(e.links?.length ? [flow.spacer(1.5), flow.text([{ text: "Links: ", font: "Helvetica-Oblique", size: 8.6, color: MUTED }, ...linkRuns(e.links, 8.6)], small)] : []),
      ],
    );
  });

  // ---- Projects ----
  flow.hold(...sectionHeading(flow, "Selected Projects", heading));
  FULL_PROJECTS.forEach(([id, n], i) => {
    flow.place(...(i > 0 ? [flow.spacer(7)] : []), ...projectBlocks(flow, id, n));
  });

  flow.place(flow.spacer(8), flow.text("More projects", { ...bold, color: ACCENT }), flow.spacer(2));
  ADDITIONAL_PROJECTS.forEach((id, k) => {
    const p = project(id);
    const links = proofLinks(p);
    const first = links[0];
    flow.placeKeep(
      [
        ...(k > 0 ? [flow.spacer(3.5)] : []),
        flow.text(
          [
            first ? ul(p.title, first.url, { font: "Helvetica-Bold", color: INK }) : { text: p.title, font: "Helvetica-Bold", color: INK },
            ...(p.team ? [{ text: `  (${p.team})`, color: MUTED } as Run] : []),
            { text: `.  ${taglineOf(p).replace(/\.+$/, "")}.` },
          ],
          body,
        ),
      ],
      [flow.text(linkRuns(links, 8.6), small)],
    );
  });

  // ---- Research ----
  flow.hold(...sectionHeading(flow, "Research", heading));
  data.research.forEach((r, i) => {
    const authorRuns: Run[] = [];
    r.authors.forEach((a, k) => {
      authorRuns.push(a === r.highlightAuthor ? { text: a, font: "Helvetica-Bold", color: INK } : { text: a });
      if (k < r.authors.length - 1) authorRuns.push({ text: ", " });
    });
    const mail = r.links?.find((l) => l.kind === "mail");
    const open = r.links?.find((l) => l.kind === "paper");
    const access = mail ? ul("Request the manuscript", mail.url, { size: 8.6, color: ACCENT }) : open ? ul(open.label, open.url, { size: 8.6, color: ACCENT }) : undefined;
    const code = r.links?.find((l) => l.kind === "github");
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(6)] : []),
        flow.text([{ text: r.title, font: "Helvetica-Bold", color: INK }], body),
        flow.text(authorRuns, small),
      ],
      [
        flow.text(
          [
            { text: `${[r.venue, r.statusNote].filter(Boolean).join(". ").replace(/\.?$/, ".")}  `, font: "Helvetica-Oblique", size: 8.6, color: MUTED },
            ...(access ? [access] : []),
            ...(code ? [{ text: "   ·   ", size: 8.6 } as Run, ul(code.label, code.url, { size: 8.6, color: ACCENT })] : []),
          ],
          small,
        ),
      ],
    );
  });
  RESEARCH_PROJECTS.forEach(([id, n]) => {
    flow.place(flow.spacer(6), ...projectBlocks(flow, id, n));
  });

  // ---- Education ----
  flow.hold(...sectionHeading(flow, "Education", heading));
  data.education.forEach((e, i) => {
    flow.place(
      ...(i > 0 ? [flow.spacer(4)] : []),
      flow.dateLine([e.url ? ul(e.institution, e.url, { font: "Helvetica-Bold", color: INK }) : { text: e.institution, font: "Helvetica-Bold", color: INK }], [{ text: e.dateRange }], body, { ...body, color: MUTED }),
      flow.dateLine([{ text: e.degree }], [{ text: e.location }], body, meta),
    );
  });

  // ---- Honors & Certifications ----
  flow.hold(...sectionHeading(flow, "Honors & Certifications", heading));
  const honorBlocks = data.honors.map((h) => flow.dateLine([h.url ? ul(h.name, h.url) : { text: h.name }], [{ text: h.year }], body, { ...body, color: MUTED }));
  flow.placeKeep([honorBlocks[0]], honorBlocks.slice(1));
  const creds = data.certifications.filter((x) => x.category === "credential");
  const credRuns: Run[] = [{ text: "Certifications: ", font: "Helvetica-Bold", color: INK }];
  creds.forEach((x, i) => {
    const bits = [x.issuer, x.year].filter(Boolean).join(", ");
    const url = certificateUrl(x);
    credRuns.push(url ? ul(x.name, url, { color: ACCENT }) : { text: x.name }, { text: ` (${bits})${i < creds.length - 1 ? "; " : "."}` });
  });
  flow.place(flow.spacer(4), flow.text(credRuns, { ...body, lineHeight: 1.4 }));

  // ---- Skills ----
  flow.place(
    ...sectionHeading(flow, "Skills", heading),
    ...data.skills.map((tier) => flow.text([{ text: `${tier.label}: `, font: "Helvetica-Bold", color: INK }, { text: tier.items.join(", ") }], { ...body, lineHeight: 1.45 })),
    flow.spacer(2),
    flow.text([{ text: "Spoken languages: ", font: "Helvetica-Bold", color: INK }, { text: profile.languages.map((l) => `${l.name} (${l.level})`).join(", ") }], body),
  );

  built.doc.end();
  return built;
}

/** Title and status, stack, what it is, how it works, then every link. */
function projectBlocks(flow: Flow, id: string, bulletCount: number): Block[] {
  const p = project(id);
  const gh = proofLinks(p)[0];
  const status = p.statusNote ?? (p.status ? p.status.replace("-", " ") : "");
  return [
    flow.dateLine(
      [gh ? ul(p.title, gh.url, { font: "Helvetica-Bold", color: INK, size: 10.2 }) : { text: p.title, font: "Helvetica-Bold", color: INK, size: 10.2 }],
      [{ text: [status, p.team].filter(Boolean).join("  |  ") }],
      bold,
      meta,
    ),
    flow.text([p.stack].filter(Boolean).join(""), { ...meta, color: ACCENT }),
    flow.spacer(1.5),
    flow.text(p.summary, body),
    flow.spacer(1.5),
    ...p.bullets.slice(0, bulletCount).map((b) => flow.bullet(b, bulletStyle, bulletOpts)),
    ...(proofLinks(p).length ? [flow.spacer(1.5), flow.text(linkRuns(proofLinks(p), 8.6), small)] : []),
  ];
}
