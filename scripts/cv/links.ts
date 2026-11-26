/** Hyperlink helpers shared by the Classic and Academic templates. */
import { link, type Run } from "./kit.ts";
import { linkShown } from "./data.ts";

/** A hyperlink that reads as one: underlined, so a reader knows it can be clicked. */
export const ul = (text: string, url: string, extra: Omit<Run, "text" | "link"> = {}): Run => link(text, url, { underline: true, ...extra });

/** "Film: youtu.be/abc  ·  Code: github.com/x/y", every address clickable. Long addresses show only their label. */
export function linkRuns(links: { label: string; url: string }[], size = 9.5): Run[] {
  const runs: Run[] = [];
  links.forEach((l, i) => {
    const { label, shown } = linkShown(l);
    if (i > 0) runs.push({ text: "  ·  ", size });
    if (shown) {
      runs.push({ text: `${label}: `, size }, ul(shown, l.url, { size }));
    } else {
      runs.push(ul(label, l.url, { size }));
    }
  });
  return runs;
}
