import type { IconType } from "react-icons";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { LuBadgeCheck, LuChartLine, LuCpu, LuFolderOpen, LuGlobe, LuHandHeart, LuPenLine, LuSmartphone, LuUsers } from "react-icons/lu";
import type { LinkItem } from "../../types";

interface Spec {
  Icon: IconType;
  /** A smaller second glyph in the corner, to tell apart links that share the main icon (several GitHub repos). */
  Badge?: IconType;
}

/** Picks an icon for a role link from its label and address. Order matters: the first match wins. */
function specFor(link: LinkItem): Spec {
  const label = link.label.toLowerCase();
  const host = (() => {
    try {
      return new URL(link.url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })();
  if (host.includes("linkedin.com")) return { Icon: FaLinkedinIn };
  if (/verify|certificate/.test(label)) return { Icon: LuBadgeCheck };
  if (/studio|team/.test(label)) return { Icon: LuUsers };
  if (host === "github.com") {
    if (/maternibot/.test(label)) return { Icon: FaGithub, Badge: LuCpu };
    if (/app/.test(label)) return { Icon: FaGithub, Badge: LuSmartphone };
    if (/website|site/.test(label)) return { Icon: FaGithub, Badge: LuGlobe };
    if (/credit/.test(label)) return { Icon: FaGithub, Badge: LuChartLine };
    if (/hand/.test(label)) return { Icon: FaGithub, Badge: LuPenLine };
    return { Icon: FaGithub };
  }
  if (/^work$|portfolio|case/.test(label)) return { Icon: LuFolderOpen };
  if (/foundation|seva/.test(label)) return { Icon: LuHandHeart };
  return { Icon: LuGlobe };
}

/**
 * Proof links for a role as a row of round icon buttons. The name shows as a tooltip on hover and keyboard focus,
 * and is the accessible name for screen readers.
 */
function ExperienceIconLinks({ links }: { links?: LinkItem[] }) {
  if (!links || links.length === 0) return null;
  return (
    <ul className="xicons" aria-label="Links for this role">
      {links.map((l) => {
        const { Icon, Badge } = specFor(l);
        return (
          <li key={l.url}>
            <a className="xi" href={l.url} target="_blank" rel="noopener noreferrer" aria-label={`${l.label} (opens in a new tab)`}>
              <Icon className="xi-main" aria-hidden="true" />
              {Badge && <Badge className="xi-badge" aria-hidden="true" />}
              <span className="xi-tip" aria-hidden="true">
                {l.label}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default ExperienceIconLinks;
