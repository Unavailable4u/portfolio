/**
 * Modern: a clean black-and-white two-column resume laid out after the reference template: a black tab beside a
 * light/extra-bold name, letter-spaced role line, contact list with underlined rows at the top right, then a wide
 * main column (summary, work experience, projects) beside a narrow column with the photo, education and skills.
 *
 * Fonts are Raleway (name, headings) and Inter (everything else), embedded from the @fontsource packages.
 * It is greyscale only. Two pages at most; the second page continues both columns under a slim running header.
 */
import { A4, Flow, createDocument, link, type Block, type Built, type PDF, type Run, type TextStyle } from "./kit.ts";
import { INTER, RALEWAY, registerModernFonts } from "./fonts.ts";
import type { CvAssets } from "./assets.ts";
import { certificateUrl, contactDetails, metaKeywords, proofLinks, project, taglineOf, type CvData } from "./data.ts";
import { sanitize } from "./text.ts";

const INK = "#111111";
const STRONG = "#2b2b2b";
const BODY = "#606060";
const SOFT = "#8a8a8a";
const HAIR = "#cfcfcf";

const LEFT_X = 43;
const LEFT_W = 340;
const RIGHT_X = 412;
const RIGHT_W = 144;
const TOP2 = 88;
const BOTTOM = A4.height - 32;

const inter = (size: number, color = BODY, font: string = INTER.light, lineHeight = 1.45): TextStyle => ({ font, size, color, lineHeight });

/** Bullets per role, so the CV stays at two pages. Roles not listed show all of theirs. */
const EXPERIENCE_BULLETS: Record<string, number> = { "Next Inc.": 3, "MedSophia Maa42": 3, "International MUN": 2, CodeAlpha: 2, "Pledge A Smile Foundation": 1 };
/** Projects in the main column, in order. */
const PROJECT_IDS = ["minime", "medsophia", "minilocker", "spherex-blink", "focusos", "toolforge", "nancy", "fbebc", "meeting-loss", "xai-startup-screening", "next-inc-immersive", "next-inc-website", "credit-scoring", "handwriting", "discord-uploader"];

/** "[github]  [film]" style labels: short, clickable, and quiet. */
function bracketLinks(links: Array<{ label: string; url: string }>, size = 7.8): Run[] {
  const runs: Run[] = [];
  links.forEach((l, i) => {
    if (i > 0) runs.push({ text: " ", size });
    runs.push({ text: "[", size, color: SOFT }, link(l.label.toLowerCase(), l.url, { size, color: BODY, underline: true }), { text: "]", size, color: SOFT });
  });
  return runs;
}

/** Section heading: bold letter-spaced caps, with a short rule under it ("under") or a rule running to the edge ("fill"). */
function heading(doc: PDF, flow: Flow, label: string, o: { size?: number; rule: "under" | "fill" | "none" }): Block {
  const size = o.size ?? 12;
  const text = sanitize(label.toUpperCase());
  const spacing = size >= 12 ? 1 : 0.8;
  doc.font(o.size && o.size < 12 ? RALEWAY.semibold : RALEWAY.bold).fontSize(size);
  const w = doc.widthOfString(text, { characterSpacing: spacing });
  const h = Math.round(size * 1.25) + (o.rule === "under" ? 11 : 3);
  return {
    h,
    draw: (x, y) => {
      doc.font(o.size && o.size < 12 ? RALEWAY.semibold : RALEWAY.bold).fontSize(size).fillColor(INK);
      doc.text(text, x, y, { lineBreak: false, characterSpacing: spacing });
      if (o.rule === "under") {
        doc.save().lineWidth(0.8).strokeColor(STRONG).moveTo(x, y + size * 1.25 + 6).lineTo(x + w + 20, y + size * 1.25 + 6).stroke().restore();
      } else if (o.rule === "fill") {
        const ry = y + size * 0.66;
        doc.save().lineWidth(0.8).strokeColor(STRONG).moveTo(x + w + 9, ry).lineTo(x + flow.width, ry).stroke().restore();
      }
    },
  };
}

/** The top of page 1: black tab, name, role line, contact list and photo. Returns where the photo ends. */
function drawHeader(doc: PDF, data: CvData, assets: CvAssets): number {
  const { profile } = data;
  const c = contactDetails(profile);

  doc.save().rect(0, 64, 16, 119).fill("#000000").restore();

  const words = profile.name.split(/\s+/);
  const first = words.slice(0, -2).join(" ").toUpperCase();
  const second = words.slice(-2).join(" ").toUpperCase();
  doc.font(RALEWAY.light).fontSize(23).fillColor(INK).text(sanitize(first), LEFT_X, 85, { lineBreak: false, characterSpacing: 0.4 });
  doc.font(RALEWAY.black).fontSize(27.5).fillColor(INK);
  const secondW = doc.widthOfString(sanitize(second), { characterSpacing: 0 });
  doc.text(sanitize(second), LEFT_X, 113, { lineBreak: false });

  // Role line: letter-spaced so it spans the width of the bold name, like the template.
  const role = sanitize((profile.title.split("·").pop() ?? profile.title).trim().toUpperCase());
  doc.font(RALEWAY.semibold).fontSize(9.6);
  const natural = doc.widthOfString(role);
  const spacing = Math.min(6, Math.max(1.5, (secondW - natural) / Math.max(1, role.length - 1)));
  doc.fillColor(STRONG).text(role, LEFT_X + 1, 151, { lineBreak: false, characterSpacing: spacing });

  // Contact list: marker, then the value, with a hairline under each row but the last.
  const rows: Array<{ mark: string; text: string; url?: string }> = [
    { mark: "M", text: c.phone ?? "" },
    { mark: "@", text: c.email.text, url: c.email.url },
    { mark: "W", text: c.site.text, url: c.site.url },
    { mark: "in", text: c.linkedin.text, url: c.linkedin.url },
    { mark: "G", text: c.github.text, url: c.github.url },
    { mark: "pin", text: c.location },
  ].filter((r) => r.text);
  const rowH = 15.4;
  rows.forEach((r, i) => {
    const cy = 91 + i * rowH;
    const markX = 382;
    if (r.mark === "pin") {
      // Same map-pin as the website's icon sprite, drawn at 12 x 12 pt.
      doc.save().translate(markX - 6.5, cy - 6.4).scale(0.54);
      doc.lineWidth(1.9).strokeColor(INK).lineJoin("round").lineCap("round");
      doc.path("M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z").stroke();
      doc.circle(12, 9.5, 2.5).stroke();
      doc.restore();
    } else {
      doc.font(RALEWAY.bold).fontSize(r.mark.length > 1 ? 8.4 : 9.6).fillColor(INK);
      const w = doc.widthOfString(r.mark);
      doc.text(r.mark, markX - w / 2, cy - 5.6, { lineBreak: false });
    }
    doc.font(INTER.light).fontSize(8.5).fillColor(STRONG);
    doc.text(sanitize(r.text), 412, cy - 5.2, { lineBreak: false, link: r.url });
    if (i < rows.length - 1) doc.save().lineWidth(0.6).strokeColor(STRONG).moveTo(397, cy + 7.2).lineTo(RIGHT_X + RIGHT_W, cy + 7.2).stroke().restore();
  });

  // Photo: square corners except the bottom right, as in the template.
  const px = RIGHT_X;
  const py = 195;
  const pw = RIGHT_W;
  const ph = (pw * assets.portrait.height) / assets.portrait.width;
  const r = 17;
  doc.save();
  doc.moveTo(px, py).lineTo(px + pw, py).lineTo(px + pw, py + ph - r).quadraticCurveTo(px + pw, py + ph, px + pw - r, py + ph).lineTo(px, py + ph).closePath().clip();
  doc.image(assets.portrait.data, px, py, { width: pw, height: ph });
  doc.restore();
  return py + ph;
}

export function buildModern(data: CvData, assets: CvAssets): Built {
  const { profile } = data;
  const built = createDocument(
    {
      title: `${profile.name} - Curriculum Vitae`,
      author: profile.name,
      subject: `${profile.title}. Curriculum vitae (modern).`,
      keywords: metaKeywords,
    },
    (page) => {
      if (page < 2) return;
      // Continuation pages: black tab, small name, hairline.
      const { doc } = built;
      doc.save().rect(0, 40, 16, 40).fill("#000000").restore();
      doc.font(RALEWAY.bold).fontSize(10).fillColor(INK).text(sanitize(profile.name.toUpperCase()), LEFT_X, 46, { lineBreak: false, characterSpacing: 1.6 });
      doc.font(INTER.light).fontSize(7.8).fillColor(SOFT).text(sanitize(profile.title), LEFT_X, 62, { lineBreak: false });
      doc.save().lineWidth(0.5).strokeColor(HAIR).moveTo(LEFT_X, 78).lineTo(RIGHT_X + RIGHT_W, 78).stroke().restore();
    },
  );
  registerModernFonts(built.doc);
  built.pager.add();
  const { doc } = built;

  const photoBottom = drawHeader(doc, data, assets);

  const left = new Flow({ doc, pager: built.pager, x: LEFT_X, width: LEFT_W, top: TOP2, bottom: BOTTOM, page: 1 });
  const right = new Flow({ doc, pager: built.pager, x: RIGHT_X, width: RIGHT_W, top: TOP2, bottom: BOTTOM, page: 1 });

  // ---------------- Left column ----------------
  left.y = 199;
  const summary = left.text(profile.summary, inter(8.5, BODY, INTER.light, 1.5), { inset: 12 });
  left.place(
    heading(doc, left, "Summary", { rule: "none" }),
    left.spacer(8),
    {
      h: summary.h,
      draw: (x, y) => {
        doc.save().lineWidth(0.8).strokeColor(SOFT).moveTo(x + 2, y + 1).lineTo(x + 2, y + summary.h - 1).stroke().restore();
        summary.draw(x, y);
      },
    },
  );

  left.hold(left.spacer(22), heading(doc, left, "Work Experience", { rule: "under" }), left.spacer(10));
  data.experience.forEach((e, i) => {
    const n = Math.min(EXPERIENCE_BULLETS[e.org] ?? e.bullets.length, e.bullets.length);
    const bullets = e.bullets.slice(0, n).map((b) => left.bullet(b, inter(8.2, BODY, INTER.light, 1.5), { glyph: "•", indent: 9, left: 2, glyphColor: SOFT }));
    const org: Run = e.orgUrl ? link(e.org, e.orgUrl, { font: INTER.medium, color: STRONG }) : { text: e.org, font: INTER.medium, color: STRONG };
    left.placeKeep(
      [
        ...(i > 0 ? [left.spacer(15)] : []),
        left.text(e.role.toUpperCase(), { font: RALEWAY.semibold, size: 10.2, color: STRONG, spacing: 0.35, lineHeight: 1.3 }),
        left.text([org, { text: "  |  ", color: SOFT }, { text: e.dateRange }], { font: INTER.regular, size: 9, color: STRONG, lineHeight: 1.45 }),
        left.spacer(5),
        bullets[0],
      ],
      [
        ...bullets.slice(1),
        ...(e.links?.length ? [left.spacer(3), left.text(bracketLinks(e.links.map((l) => ({ label: l.label, url: l.url }))), inter(7.8, BODY, INTER.light, 1.5), { inset: 11 })] : []),
      ],
    );
  });

  left.hold(left.spacer(22), heading(doc, left, "Projects", { size: 11, rule: "none" }), left.spacer(7));
  PROJECT_IDS.forEach((id, i) => {
    const p = project(id);
    const tag = taglineOf(p).replace(/\.+$/, "");
    const runs: Run[] = [
      { text: `${p.title.split(/[:&]/)[0].trim()}: `, font: INTER.medium, color: STRONG },
      { text: `${tag}${/[?!]$/.test(tag) ? "" : "."} ` },
      ...bracketLinks(proofLinks(p)),
    ];
    left.place(...(i > 0 ? [left.spacer(4.5)] : []), left.text(runs, inter(8.2, BODY, INTER.light, 1.45), { inset: 2 }));
  });

  // ---------------- Right column ----------------
  right.y = photoBottom + 22;
  right.hold(heading(doc, right, "Education", { rule: "fill" }), right.spacer(8));
  data.education.forEach((e, i) => {
    right.place(
      ...(i > 0 ? [right.spacer(9)] : []),
      right.text(e.degree.replace(/^B\.Sc\. in /, "B.Sc. in\n").split("\n").join(" "), inter(8.6, STRONG, INTER.semibold, 1.35)),
      right.spacer(2),
      right.text(e.url ? [link(e.institution, e.url, { color: BODY })] : e.institution, inter(8.3, BODY, INTER.light, 1.4)),
      right.text(e.dateRange, inter(7.8, SOFT, INTER.light, 1.5)),
    );
  });

  right.hold(right.spacer(16), heading(doc, right, "Skills", { rule: "fill" }), right.spacer(8));
  data.skills.forEach((tier, i) => {
    right.placeKeep(
      [
        ...(i > 0 ? [right.spacer(7)] : []),
        right.text(tier.label, inter(9.2, STRONG, INTER.medium, 1.4)),
        right.spacer(3),
        right.bullet(tier.items[0], inter(8.1, BODY, INTER.light, 1.33), { glyph: "•", indent: 9, left: 2, glyphColor: SOFT }),
      ],
      tier.items.slice(1).map((it) => right.bullet(it, inter(8.1, BODY, INTER.light, 1.33), { glyph: "•", indent: 9, left: 2, glyphColor: SOFT })),
    );
  });
  right.placeKeep(
    [right.spacer(7), right.text("Languages", inter(9.2, STRONG, INTER.medium, 1.4)), right.spacer(3)],
    profile.languages.map((l) => right.bullet(`${l.name}: ${l.level}`, inter(8.1, BODY, INTER.light, 1.33), { glyph: "•", indent: 9, left: 2, glyphColor: SOFT })),
  );

  right.hold(right.spacer(16), heading(doc, right, "Research", { rule: "fill" }), right.spacer(8));
  data.research.forEach((r, i) => {
    const access = r.links?.find((l) => l.kind === "paper") ?? r.links?.find((l) => l.kind === "mail");
    right.place(
      ...(i > 0 ? [right.spacer(8)] : []),
      right.text(r.title.split(":")[0], inter(8.5, STRONG, INTER.semibold, 1.35)),
      right.text(`${r.venue ?? ""}${r.venue ? ". " : ""}${r.statusNote}`, inter(7.9, BODY, INTER.light, 1.45)),
      ...(access ? [right.text(bracketLinks([{ label: access.kind === "mail" ? "request manuscript" : "paper", url: access.url }]), inter(7.8))] : []),
    );
  });

  right.hold(right.spacer(16), heading(doc, right, "Honors", { rule: "fill" }), right.spacer(8));
  data.honors.forEach((h, i) => {
    const name: Run = h.url ? link(h.name, h.url, { color: STRONG }) : { text: h.name, color: STRONG };
    right.place(...(i > 0 ? [right.spacer(5)] : []), right.text([name, { text: `  ${h.year}`, color: SOFT, font: INTER.light, size: 7.4 }], inter(8, STRONG, INTER.medium, 1.4)));
  });

  const creds = data.certifications.filter((x) => x.category === "credential");
  right.hold(right.spacer(16), heading(doc, right, "Certifications", { rule: "fill" }), right.spacer(8));
  creds.forEach((x, i) => {
    const url = certificateUrl(x);
    const name: Run = url ? link(x.name, url, { color: STRONG, underline: true }) : { text: x.name, color: STRONG };
    right.place(...(i > 0 ? [right.spacer(3)] : []), right.text([name, { text: `  ${[x.issuer, x.year].filter(Boolean).join(", ")}`, color: SOFT, font: INTER.light, size: 7.4 }], inter(7.9, STRONG, INTER.medium, 1.38)));
  });

  doc.end();
  return built;
}
