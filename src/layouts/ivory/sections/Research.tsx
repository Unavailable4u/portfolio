import { Fragment } from "react";
import { research } from "../../../data/research";
import { blurbOf, linkProps, ongoingResearch, researchNoteOf, researchStatusLabel, sentences, titleOf } from "../content";

function Research() {
  return (
    <section className="research" id="research">
      <div className="wrap">
        <div className="shead rv">
          <span className="label center">Research</span>
          <h2>
            Papers and <em>ongoing</em> research
          </h2>
        </div>

        {research.map((paper) => {
          const mail = paper.links?.find((l) => l.kind === "mail");
          const paperLink = paper.links?.find((l) => l.kind === "paper");
          const code = paper.links?.find((l) => l.kind === "github");
          // Papers under review are shared by email; public preprints link straight to the paper.
          const action = mail
            ? { link: mail, note: "Manuscript available on request while under review.", cta: "Request manuscript" }
            : paperLink
              ? { link: paperLink, note: paper.statusNote, cta: paperLink.label }
              : undefined;
          return (
            <article key={paper.id} className="paper rv">
              <div className="paper-meta">
                <span>{paper.venue ?? "Research paper"}</span>
                <span className="st">Status: {researchStatusLabel[paper.status]}</span>
              </div>
              <h3>{paper.title}</h3>
              <p className="authors">
                {paper.authors.map((author, i) => (
                  <Fragment key={author}>
                    {i > 0 && ", "}
                    {author === paper.highlightAuthor ? <strong>{author}</strong> : author}
                  </Fragment>
                ))}
              </p>
              {paper.affiliation && <p className="aff">{paper.affiliation}</p>}

              <div className={`rgrid${paper.stats.length === 0 ? " solo" : ""}`}>
                <div className="abstract">
                  <h4>Abstract</h4>
                  {sentences(paper.summary).map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  <div className="kw">
                    {paper.keywords.map((keyword) => (
                      <span key={keyword}>{keyword}</span>
                    ))}
                  </div>
                </div>
                {paper.stats.length > 0 && (
                  <div>
                    <h4>Key results</h4>
                    <ul className="res">
                      {paper.stats.map((stat) => (
                        <li key={stat.label}>
                          <b>{stat.value}</b>
                          {stat.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {action && (
                <div className="paper-foot">
                  <p>{action.note}</p>
                  <span className="pf-actions">
                    {code && (
                      <a className="btn sm" href={code.url} {...linkProps(code.url)}>
                        View code
                      </a>
                    )}
                    <a className="btn sm" href={action.link.url} {...linkProps(action.link.url)}>
                      {action.cta}{" "}
                      <span className="arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  </span>
                </div>
              )}
            </article>
          );
        })}

        {ongoingResearch.map((item) => {
          const repo = item.links?.[0];
          return (
            <article key={item.id} className="ongoing rv">
              <div>
                <span className="og-label">Ongoing research · {researchNoteOf(item)}</span>
                <h4>{titleOf(item)}</h4>
                <p>{blurbOf(item)}</p>
              </div>
              {repo && (
                <a className="btn sm" href={repo.url} {...linkProps(repo.url)}>
                  View repository{" "}
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Research;
