/**
 * Classic: single-column, black and white, ATS-friendly. Mirrors a traditional
 * resume with a centered Times name, one contact line, ruled section headings
 * and right-aligned dates.
 */
import { A4, Flow, createDocument, link, sectionHeading, type Block, type Built, type HeadingStyle, type Run, type TextStyle } from "./kit.ts";
import { certificateUrl, contactDetails, displayUrl, githubLinks, metaKeywords, proofLinks, project, taglineOf, type CvData } from "./data.ts";
import { linkRuns, ul } from "./links.ts";

const BLACK = "#000000";
const GREY = "#333333";
const MARGIN_X = 46;
const MARGIN_TOP = 40;
const MARGIN_BOTTOM = 38;

const body: TextStyle = { font: "Times-Roman", size: 10, color: BLACK, lineHeight: 1.22 };
const bold: TextStyle = { ...body, font: "Times-Bold" };
const italic: TextStyle = { ...body, font: "Times-Italic", color: GREY };
const bulletStyle: TextStyle = { ...body, lineHeight: 1.2 };

const heading: HeadingStyle = {
  font: "Times-Bold",
  size: 10.5,
  color: BLACK,
  spacing: 1.1,
  uppercase: true,
  before: 6.5,
  gap: 1.5,
  after: 3.5,
  rule: { color: BLACK, thickness: 0.6 },
};

/** Roles may show fewer bullets; this picks which ones (data order otherwise). */
const EXPERIENCE_BULLETS: Record<string, number[]> = {
  // Skip the "not diagnosis" caveat line to make room for the hardware work.
  "MedSophia Maa42": [0, 2],
  // One line each for the two non-technical internships.
  "International MUN": [0],
  "Pledge A Smile Foundation": [0],
};
const MAX_EXPERIENCE_BULLETS = 2;

const PROJECT_IDS = ["minime", "medsophia", "minilocker"];
/** Each project opens with its summary (what it is); these are the supporting bullets (how it works), by index. */
const PROJECT_PICKS: Record<string, number[]> = { minime: [0], medsophia: [3], minilocker: [0] };
/** Minor certificates left off this one-column CV to keep it at two pages (all stay on the site and in the other CVs). */
const OMIT_CERTS = ["HTML", "Preparatory Online Training on IELTS"];
/** Links left off this two-page CV (they are all in the Signature CV and on the site). */
const SKIP_LINK_LABELS = ["Website source"];
const keepLink = (l: { label: string }) => !SKIP_LINK_LABELS.includes(l.label);
/** Listed in two lines each (title and links), so every project can be checked without filling the page. */
const MORE_PROJECT_IDS = ["focusos", "spherex-blink", "toolforge"];
const SMALL_PROJECT_IDS = ["next-inc-immersive", "next-inc-website", "credit-scoring", "handwriting", "discord-uploader"];
/** Research projects with no paper of their own: FBEBC in full, the rest in two lines. The XAI study sits under its paper. */
const RESEARCH_PROJECT_IDS = ["fbebc", "meeting-loss"];
const RESEARCH_FULL_BULLETS: Record<string, number> = { fbebc: 0 };


export function buildClassic(data: CvData): Built {
  const { profile } = data;
  const built = createDocument({
    title: `${profile.name} - Curriculum Vitae`,
    author: profile.name,
    subject: `${profile.title}. Curriculum vitae (classic).`,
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
    [link(c.email.text, c.email.url)],
    [link(c.linkedin.text, c.linkedin.url)],
    [link(c.github.text, c.github.url)],
    [link(c.site.text, c.site.url)],
  ];
  flow.place(
    flow.text(profile.name, { font: "Times-Bold", size: 22, color: BLACK, align: "center", lineHeight: 1.15 }),
    flow.spacer(2),
    flow.text(profile.title, { font: "Times-Italic", size: 10.5, color: GREY, align: "center", lineHeight: 1.2 }),
    flow.spacer(3),
    flow.items(contact, { text: " | ", color: GREY }, { ...body, size: 9, align: "center" }),
  );

  // ---- Profile ----
  flow.place(...sectionHeading(flow, "Profile", heading), flow.text(profile.summary, { ...body, align: "left" }));

  // ---- Education ----
  flow.hold(...sectionHeading(flow, "Education", heading));
  data.education.forEach((e, i) => {
    flow.place(
      ...(i > 0 ? [flow.spacer(3)] : []),
      flow.dateLine([e.url ? ul(e.institution, e.url) : { text: e.institution }], [{ text: e.dateRange }], bold, bold),
      flow.dateLine([{ text: e.degree }], [{ text: e.location }], italic, italic),
    );
  });

  // ---- Experience ----
  flow.hold(...sectionHeading(flow, "Experience", heading));
  data.experience.forEach((e, i) => {
    const picks = EXPERIENCE_BULLETS[e.org] ?? e.bullets.slice(0, MAX_EXPERIENCE_BULLETS).map((_, k) => k);
    const bullets: Block[] = picks.map((k) => flow.bullet(e.bullets[k], bulletStyle));
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(4)] : []),
        flow.dateLine([{ text: e.role }], [{ text: e.dateRange }], bold, bold),
        flow.dateLine([e.orgUrl ? ul(e.org, e.orgUrl) : { text: e.org }], [{ text: e.location }], italic, italic),
        ...bullets.slice(0, 1),
      ],
      [
        ...bullets.slice(1),
        ...(e.links?.length ? [flow.text([{ text: "Links: ", size: 9.5, font: "Times-Italic" }, ...linkRuns(e.links.filter((l) => keepLink(l) && !(e.org === "MedSophia Maa42" && l.label === "LinkedIn")))], { ...body, size: 9.5 })] : []),
      ],
    );
  });

  // ---- Research ----
  flow.hold(...sectionHeading(flow, "Research", heading));
  data.research.forEach((r, i) => {
    const authorRuns: Run[] = [];
    r.authors.forEach((a, k) => {
      authorRuns.push(a === r.highlightAuthor ? { text: a, font: "Times-Bold" } : { text: a });
      if (k < r.authors.length - 1) authorRuns.push({ text: ", " });
    });
    const mail = r.links?.find((l) => l.kind === "mail");
    const open = r.links?.find((l) => l.kind === "paper");
    const access = mail ? ul("Request the manuscript", mail.url, { size: 9.5 }) : open ? ul(open.label, open.url, { size: 9.5 }) : undefined;
    const code = r.links?.find((l) => l.kind === "github");
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(4)] : []),
        flow.text([...authorRuns, { text: ". " }, { text: `${r.title}. `, font: "Times-Italic", color: BLACK }], { ...body, align: "left" }),
      ],
      [
        flow.text([{ text: `${[r.venue, r.statusNote].filter(Boolean).join(". ").replace(/\.?$/, ".")}  `, size: 9.5, font: "Times-Italic", color: GREY }, ...(access ? [access] : []), ...(code ? [{ text: "  ·  ", size: 9.5 } as Run, ul(code.label, code.url, { size: 9.5 })] : [])], { ...body, size: 9.5 }),
      ],
    );
  });
  RESEARCH_PROJECT_IDS.forEach((id) => {
    const p = project(id);
    const links = proofLinks(p);
    const first = links[0];
    const n = RESEARCH_FULL_BULLETS[id];
    if (n !== undefined) {
      const bullets = p.bullets.slice(0, n).map((b) => flow.bullet(b, bulletStyle));
      flow.placeKeep(
        [
          flow.spacer(4),
          flow.dateLine(
            [first ? ul(p.title, first.url, { font: "Times-Bold" }) : { text: p.title, font: "Times-Bold" }],
            [{ text: p.statusNote ?? "" }],
            bold,
            { ...italic, size: 9.5 },
          ),
          flow.text(p.stack, italic),
          flow.text(p.summary, body),
          ...bullets.slice(0, 1),
        ],
        [...bullets.slice(1), ...(links.length ? [flow.text(linkRuns(links), { ...body, size: 9.5 })] : [])],
      );
      return;
    }
    flow.placeKeep([
      flow.spacer(3),
      flow.dateLine(
        [first ? ul(p.title, first.url, { font: "Times-Bold" }) : { text: p.title, font: "Times-Bold" }, { text: `  ${p.tags.slice(0, 3).join(", ")}`, font: "Times-Italic", color: GREY, size: 9.5 }],
        [{ text: p.statusNote ?? (p.status ? p.status.replace("-", " ") : "") }],
        bold,
        { ...italic, size: 9.5 },
      ),
      flow.text(taglineOf(p), { ...body, size: 9.5 }),
      flow.text(linkRuns(links), { ...body, size: 9.5 }),
    ]);
  });

  // ---- Projects ----
  flow.hold(...sectionHeading(flow, "Projects", heading));
  PROJECT_IDS.forEach((id, i) => {
    const p = project(id);
    const gh = proofLinks(p)[0];
    const bullets = (PROJECT_PICKS[id] ?? [0]).map((k) => flow.bullet(p.bullets[k], bulletStyle));
    flow.placeKeep(
      [
        ...(i > 0 ? [flow.spacer(4)] : []),
        flow.dateLine(
          [gh ? ul(p.title, gh.url, { font: "Times-Bold" }) : { text: p.title }],
          gh ? [ul(displayUrl(gh.url), gh.url, { font: "Times-Roman", size: 9.5 })] : [],
          bold,
          { ...body, size: 9.5 },
        ),
        flow.text(p.summary, body),
        flow.text([p.stack, p.team].filter(Boolean).join("  |  "), { ...italic, size: 9.5 }),
        ...bullets.slice(0, 1),
      ],
      [
        ...bullets.slice(1),
        ...(proofLinks(p).filter((l) => l.url !== gh?.url && keepLink(l)).length
          ? [flow.text(linkRuns(proofLinks(p).filter((l) => l.url !== gh?.url && keepLink(l))), { ...body, size: 9.5 })]
          : []),
      ],
    );
  });

  // More projects, each with every link a reader could use to check it.
  MORE_PROJECT_IDS.forEach((id) => {
    const p = project(id);
    const links = proofLinks(p);
    const first = links[0];
    flow.placeKeep(
      [
        flow.spacer(3),
        flow.dateLine(
          [first ? ul(p.title, first.url, { font: "Times-Bold" }) : { text: p.title, font: "Times-Bold" }, { text: `  ${p.tags.slice(0, 3).join(", ")}`, font: "Times-Italic", color: GREY, size: 9.5 }],
          [{ text: [p.statusNote ?? (p.status ? p.status.replace("-", " ") : ""), p.team].filter(Boolean).join("  |  ") }],
          bold,
          { ...italic, size: 9.5 },
        ),
        flow.text(taglineOf(p), { ...body, size: 9.5 }),
      ],
      [flow.text(linkRuns(links), { ...body, size: 9.5 })],
    );
  });
  flow.place(
    flow.spacer(3),
    flow.text(
      [
        { text: "Smaller builds: ", font: "Times-Bold", size: 9.5 },
        ...SMALL_PROJECT_IDS.flatMap((id, i) => {
          const p = project(id);
          const g = githubLinks(p)[0];
          return [...(i > 0 ? [{ text: "  ·  ", size: 9.5 } as Run] : []), g ? ul(p.title, g.url, { size: 9.5 }) : ({ text: p.title, size: 9.5 } as Run)];
        }),
      ],
      { ...body, size: 9.5 },
    ),
  );

  // ---- Honors & Certifications ----
  flow.hold(...sectionHeading(flow, "Honors & Certifications", heading));
  const honorBlocks = data.honors.map((h) => flow.dateLine([h.url ? ul(h.name, h.url) : { text: h.name }], [{ text: h.year }], body, body));
  const creds = data.certifications.filter((x) => x.category === "credential" && !OMIT_CERTS.some((n) => x.name.startsWith(n)));
  const credRuns: Run[] = [{ text: "Certifications: ", font: "Times-Bold" }];
  creds.forEach((x, i) => {
    const bits = [x.issuer, x.year].filter(Boolean).join(", ");
    const url = certificateUrl(x);
    credRuns.push(url ? ul(x.name, url) : { text: x.name }, { text: ` (${bits})${i < creds.length - 1 ? "; " : "."}` });
  });
  flow.placeKeep([honorBlocks[0]], honorBlocks.slice(1));
  flow.place(flow.spacer(2), flow.text(credRuns, { ...body, lineHeight: 1.2 }));

  // ---- Technical Skills ----
  flow.place(...sectionHeading(flow, "Technical Skills", heading), ...skillLines(flow, data));
  flow.place(
    flow.spacer(2),
    flow.text(
      [
        { text: "Spoken Languages: ", font: "Times-Bold" },
        { text: profile.languages.map((l) => `${l.name} (${l.level})`).join(", ") },
      ],
      body,
    ),
  );

  built.doc.end();
  return built;
}

function skillLines(flow: Flow, data: CvData): Block[] {
  return data.skills.map((tier) =>
    flow.text(
      [
        { text: `${tier.label}: `, font: "Times-Bold" },
        { text: tier.items.join(", ") },
      ],
      { ...body, lineHeight: 1.22 },
    ),
  );
}
