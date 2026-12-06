import { profile } from "../../../data/profile";
import type { ProjectItem } from "../../../types";
import {
  blurbOf,
  countWord,
  extraLinks,
  featuredProjects,
  linkProps,
  otherProjects,
  primaryLink,
  projectImage,
  stackOf,
  statusView,
  titleOf,
} from "../content";

function FeaturedCard({ project, index }: { project: ProjectItem; index: number }) {
  const title = titleOf(project);
  const image = projectImage(project, "card");
  const primary = primaryLink(project);
  const extras = extraLinks(project);

  return (
    <article className={`fcard rv${index > 0 ? ` d${index}` : ""}`}>
      <div className={`shot${image.fit === "contain" ? " contain" : ""}`}>
        <img
          src={image.src}
          alt={image.real ? `${title} screenshot` : `${title} (placeholder screenshot)`}
          width={800}
          height={500}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="fmeta">
        <div>
          <h3>{title}</h3>
          <p>{blurbOf(project)}</p>
        </div>
        {primary && (
          <a className="go" href={primary.url} {...linkProps(primary.url)} aria-label={`${title}: ${primary.label}`}>
            ↗
          </a>
        )}
      </div>
      {extras.length > 0 && (
        <p className="flinks">
          {extras.map((link) => (
            <a key={link.url} href={link.url} {...linkProps(link.url)}>
              {link.label}
            </a>
          ))}
        </p>
      )}
      {project.note && <p className="fnote">{project.note}</p>}
      <p className="stack">{stackOf(project)}</p>
    </article>
  );
}

function ProjectRow({ project }: { project: ProjectItem }) {
  const title = titleOf(project);
  const image = projectImage(project, "row");
  const links = (project.links ?? []).slice(0, 3);
  const status = project.status ? statusView[project.status] : undefined;

  return (
    <div className="mp-row">
      <div
        className="mp-thumb"
        style={{
          backgroundImage: `url(${image.src})`,
          ...(image.fit === "contain" ? { backgroundSize: "contain", backgroundRepeat: "no-repeat" } : {}),
        }}
        role="img"
        aria-label={image.real ? `${title} screenshot` : `${title} placeholder screenshot`}
      />
      <div>
        <h4>{title}</h4>
        <p className="d">{blurbOf(project)}</p>
        {project.note && <p className="note">{project.note}</p>}
      </div>
      <p className="stk">{stackOf(project)}</p>
      <span className="st-c">{status && <span className={`status ${status.tone}`}>{status.label}</span>}</span>
      <span className="lks">
        {links.map((link) => (
          <a key={link.url} className="lk" href={link.url} {...linkProps(link.url)}>
            {link.label} →
          </a>
        ))}
      </span>
    </div>
  );
}

function Work() {
  return (
    <>
      <section className="work" id="work">
        <div className="wrap">
          <div className="work-head rv">
            <div>
              <span className="label">Featured projects</span>
              <h2>
                Selected <em>work</em>
              </h2>
            </div>
            <a className="btn sm" href={profile.github} {...linkProps(profile.github)}>
              All on GitHub{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
          <div className="feat">
            {featuredProjects.map((project, i) => (
              <FeaturedCard key={project.id} project={project} index={i} />
            ))}
          </div>
        </div>
      </section>

      {otherProjects.length > 0 && (
        <section className="more-projects" aria-labelledby="more-projects-title">
          <div className="wrap">
            {/* Collapsed by default so the long list does not crowd the featured work. */}
            <details className="mp-details rv">
              <summary className="mp-title">
                <h3 id="more-projects-title">
                  More <em>projects</em>
                </h3>
                <span className="mp-side">
                  <span className="mp-count">{countWord(otherProjects.length)} smaller builds</span>
                  <span className="btn sm mp-toggle" aria-hidden="true">
                    <span className="when-closed">Show all</span>
                    <span className="when-open">Hide</span>
                    <span className="arrow">↓</span>
                  </span>
                </span>
              </summary>
              <div className="mp-list">
                {otherProjects.map((project) => (
                  <ProjectRow key={project.id} project={project} />
                ))}
              </div>
            </details>
          </div>
        </section>
      )}
    </>
  );
}

export default Work;
