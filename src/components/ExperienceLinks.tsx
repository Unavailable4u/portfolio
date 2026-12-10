import type { LinkItem } from "../types";

interface ExperienceLinksProps {
  links?: LinkItem[];
  /** Each theme styles this class in its own stylesheet. */
  className?: string;
}

/** The proof links for a role (company site, team page, source code), as a row of small links. */
function ExperienceLinks({ links, className = "xlinks" }: ExperienceLinksProps) {
  if (!links || links.length === 0) return null;
  return (
    <ul className={className} aria-label="Links for this role">
      {links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noopener noreferrer">
            {l.label}
            <span aria-hidden="true"> ↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default ExperienceLinks;
