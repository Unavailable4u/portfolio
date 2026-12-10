/**
 * Academic: research-CV ordering in a single Times column. Education, honors
 * and research come first; experience is condensed.
 */
import { A4, Flow, createDocument, link, sectionHeading, type Block, type Built, type HeadingStyle, type Run, type TextStyle } from "./kit.ts";
import { certificateUrl, contactDetails, metaKeywords, proofLinks, project, statusLabel, taglineOf, type CvData } from "./data.ts";
import { linkRuns, ul } from "./links.ts";

const BLACK = "#000000";
const GREY = "#3A3A3A";
const RULE = "#777777";
const MARGIN_X = 48;
const MARGIN_TOP = 42;
const MARGIN_BOTTOM = 40;

const body: TextStyle = { font: "Times-Roman", size: 10, color: BLACK, lineHeight: 1.22 };
const bold: TextStyle = { ...body, font: "Times-Bold" };
const italic: TextStyle = { ...body, font: "Times-Italic", color: GREY };

const heading: HeadingStyle = {
  font: "Times-Bold",
  size: 11.5,
  color: BLACK,
  before: 9,
  gap: 1.5,
  after: 4,
  rule: { color: RULE, thickness: 0.5 },
};

/** Research projects in display order, with how many bullets to show. */
const RESEARCH: Array<{ id: string; bullets: number; summary?: boolean }> = [
  { id: "fbebc", bullets: 0, summary: true },
  { id: "meeting-loss", bullets: 0, summary: true },
  { id: "minime", bullets: 0, summary: true },
  { id: "medsophia", bullets: 0, summary: true },
];
/** Listed after the research, each title and link clickable. */
const OTHER_PROJECT_IDS = ["minilocker", "spherex-blink", "toolforge", "nancy", "next-inc-immersive", "next-inc-website"];
/** Listed on one line (title and links only) to keep the CV at two pages. */
const COMPACT_OTHER_IDS = ["next-inc-immersive", "next-inc-website"];
/** Minor certificates left off this CV to stay at two pages (they remain on the site and in the other CVs). */
const OMIT_CERTS = ["HTML", "Preparatory Online Training on IELTS"];
const MAX_EXPERIENCE_BULLETS = 2;
const EXPERIENCE_BULLETS: Record<string, number[]> = {
  "MedSophia Maa42": [0, 2],
  // Condensed: one line each for the two non-technical internships.
  "International MUN": [0],
  "Pledge A Smile Foundation": [0],
};

export function buildAcademic(data: CvData): Built {
  const { profile } = data;
  const built = createDocument({
    title: `${profile.name} - Curriculum Vitae`,
    author: profile.name,
    subject: `${profile.title}. Curriculum vitae (academic).`,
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
  const bullet = (t: string): Block => flow.bullet(t, { ...body, lineHeight: 1.2 });

  // ---- Header ----
  const c = contactDetails(profile);
  const contact: Run[][] = [
    [{ text: c.location }],
    ...(c.phone ? [[{ text: c.phone }]] : []),
    [link(c.email.text, c.email.url)],
    [link(c.linkedin.text, c.linkedin.url)],
    [link(c.github.text, c.github.url)],
    [link(c.site.text, c.site.url)],
  ];
  flow.place(
    flow.text(profile.name, { font: "Times-Bold", size: 21, color: BLACK, align: "center", lineHeight: 1.15 }),
    flow.spacer(2),
    flow.text("Curriculum Vitae", { font: "Times-Italic", size: 10.5, color: GREY, align: "center", lineHeight: 1.2 }),
    flow.spacer(3),
    flow.items(contact, { text: " | ", color: GREY }, { ...body, size: 9, align: "center" }),
  );

  // ---- Summary ----
  flow.place(...sectionHeading(flow, "Summary", heading), flow.text(profile.summary, { ...body, align: "left" }));

  // ---- Education ----
  flow.hold(...sectionHeading(flow, "Education", heading));
  data.education.forEach((e, i) => {
    flow.place(
      ...(i > 0 ? [flow.spacer(3)] : []),
      flow.dateLine([e.url ? ul(e.institution, e.url) : { text: e.institution }], [{ text: e.dateRange }], bold, body),
      flow.dateLine([{ text: e.degree }], [{ text: e.location }], italic, italic),
    );
  });

  // ---- Honors & Awards ----
  flow.hold(...sectionHeading(flow, "Honors & Awards", heading));
  const honorBlocks = data.honors.map((h) =>
    flow.dateLine(
      [h.url ? ul(h.name, h.url) : { text: h.name }],
      [{ text: h.year }],
      body,
      body,
    ),
  );
  flow.placeKeep([honorBlocks[0]], honorBlocks.slice(1));

  // ---- Publications ----
  flow.hold(...sectionHeading(flow, "Publications & Manuscripts", heading));
  data.research.forEach((r, i) => {
    const authorRuns: Run[] = [];
    r.authors.forEach((a, k) => {
      authorRuns.push(a === r.highlightAuthor ? { text: a, font: "Times-Bold" } : { text: a });
      if (k < r.authors.length - 1) authorRuns.push({ text: ", " });
    });
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(4)] : []),
        flow.text([...authorRuns, { text: ". " }, { text: `${r.title}. `, font: "Times-Italic", color: BLACK }], { ...body, align: "left" }),
      ],
      [
        flow.text([r.affiliation, r.statusNote].filter(Boolean).join(". ").replace(/\.?$/, "."), { ...body, size: 9.5, color: GREY }),
        flow.text([{ text: "Keywords: ", font: "Times-Bold", size: 9.5 }, { text: r.keywords.join(", "), size: 9.5 }], { ...body, size: 9.5 }),
        ...(r.links?.find((l) => l.kind === "mail")
          ? [flow.text([{ text: "Manuscript: ", font: "Times-Bold", size: 9.5 }, ul("available on request", r.links.find((l) => l.kind === "mail")!.url, { size: 9.5 })], { ...body, size: 9.5 })]
          : []),
        ...(r.links?.some((l) => l.kind === "paper" || l.kind === "github")
          ? [flow.text(linkRuns(r.links.filter((l) => l.kind === "paper" || l.kind === "github")), { ...body, size: 9.5 })]
          : []),
      ],
    );
  });

  // ---- Research & Selected Projects ----
  flow.hold(...sectionHeading(flow, "Research & Selected Projects", heading));
  RESEARCH.forEach(({ id, bullets: n, summary }, i) => {
    const p = project(id);
    const status = statusLabel(p.status);
    const links = proofLinks(p);
    const bullets = p.bullets.slice(0, n).map(bullet);
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(4.5)] : []),
        flow.dateLine(
          [
            links[0] ? ul(p.title, links[0].url, { font: "Times-Bold" }) : { text: p.title, font: "Times-Bold" },
            ...((p.statusNote ?? status) ? [{ text: ` (${p.statusNote ?? status})`, font: "Times-Italic", color: GREY } as Run] : []),
          ],
          [],
          body,
        ),
        ...(summary ? [flow.text(p.summary, italic)] : []),
        ...bullets.slice(0, 1),
      ],
      [
        ...bullets.slice(1),
        ...(p.note ? [flow.text([{ text: "Note: ", font: "Times-Bold" }, { text: p.note }], { ...body, size: 9.5 })] : []),
        ...(links.length ? [flow.text(linkRuns(links, 9), { ...body, size: 9 })] : []),
      ],
    );
  });

  // Other projects: one line each saying what it is, every title and link clickable.
  flow.place(flow.spacer(4.5), flow.text("Other projects", { ...bold, size: 9.5 }));
  OTHER_PROJECT_IDS.filter((id) => !COMPACT_OTHER_IDS.includes(id)).forEach((id) => {
    const p = project(id);
    const links = proofLinks(p);
    const runs: Run[] = [
      links[0] ? ul(p.title, links[0].url, { size: 9.5, font: "Times-Bold" }) : { text: p.title, size: 9.5, font: "Times-Bold" },
      ...(p.team ? [{ text: ` (${p.team})`, size: 9.5, font: "Times-Italic", color: GREY } as Run] : []),
      { text: `. ${taglineOf(p).replace(/\.+$/, "")}.`, size: 9.5 },
    ];
    if (links.length > 1) {
      runs.push({ text: " (", size: 9.5 });
      links.slice(1).forEach((l, k) => {
        if (k > 0) runs.push({ text: ", ", size: 9.5 });
        runs.push(ul(l.label.toLowerCase(), l.url, { size: 9.5 }));
      });
      runs.push({ text: ")", size: 9.5 });
    }
    flow.place(flow.spacer(1.5), flow.text(runs, { ...body, size: 9.5 }));
  });
  const compactRuns: Run[] = [{ text: "Next Inc. company sites: ", size: 9.5 }];
  COMPACT_OTHER_IDS.forEach((id, i) => {
    const p = project(id);
    const links = proofLinks(p);
    if (i > 0) compactRuns.push({ text: "  ·  ", size: 9.5 });
    compactRuns.push(links[0] ? ul(p.title, links[0].url, { size: 9.5, font: "Times-Bold" }) : { text: p.title, size: 9.5, font: "Times-Bold" });
    if (links.length > 1) compactRuns.push({ text: ` (${links.slice(1).map((l) => l.label.toLowerCase()).join(", ")})`, size: 9.5 });
  });
  flow.place(flow.spacer(1.5), flow.text(compactRuns, { ...body, size: 9.5 }));

  // ---- Experience ----
  flow.hold(...sectionHeading(flow, "Experience", heading));
  data.experience.forEach((e, i) => {
    const picks = EXPERIENCE_BULLETS[e.org] ?? e.bullets.slice(0, MAX_EXPERIENCE_BULLETS).map((_, k) => k);
    const bullets = picks.map((k) => bullet(e.bullets[k]));
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(3.5)] : []),
        flow.dateLine([{ text: e.role }], [{ text: e.dateRange }], bold, body),
        flow.dateLine([e.orgUrl ? ul(e.org, e.orgUrl) : { text: e.org }], [{ text: e.location }], italic, italic),
        ...bullets.slice(0, 1),
      ],
      bullets.slice(1),
    );
  });

  // ---- Certifications & Training ----
  const creds = data.certifications.filter((x) => x.category === "credential" && !OMIT_CERTS.some((n) => x.name.startsWith(n)));
  const credBlocks = creds.map((x) =>
    flow.dateLine(
      [certificateUrl(x) ? ul(x.name, certificateUrl(x)!, { font: "Times-Roman" }) : { text: x.name, font: "Times-Roman" }, { text: `, ${x.issuer}`, font: "Times-Italic", color: GREY }],
      x.year ? [{ text: x.year }] : [],
      body,
      body,
    ),
  );
  flow.place(...sectionHeading(flow, "Certifications & Training", heading), credBlocks[0]);
  credBlocks.slice(1).forEach((b) => flow.place(b));

  // ---- Competitions ----
  const comps = data.certifications.filter((x) => x.category === "competition");
  const compRuns: Run[] = [];
  comps.forEach((x, i) => {
    const bits = [x.year, x.note ? x.note.replace(/\.$/, "") : undefined].filter(Boolean).join(", ");
    const url = certificateUrl(x);
    compRuns.push(url ? ul(x.name, url) : { text: x.name }, { text: `${bits ? ` (${bits})` : ""}${i < comps.length - 1 ? "; " : "."}` });
  });
  flow.place(...sectionHeading(flow, "Competitions", heading), flow.text(compRuns, { ...body, size: 9.5, lineHeight: 1.22 }));

  // ---- Skills ----
  const skillLines = data.skills.map((tier) =>
    flow.text([{ text: `${tier.label}: `, font: "Times-Bold" }, { text: tier.items.join(", ") }], body),
  );
  const languageLine = flow.text(
    [{ text: "Languages: ", font: "Times-Bold" }, { text: profile.languages.map((l) => `${l.name} (${l.level})`).join(", ") }],
    body,
  );
  flow.place(...sectionHeading(flow, "Skills & Languages", heading), ...skillLines, languageLine);

  built.doc.end();
  return built;
}
