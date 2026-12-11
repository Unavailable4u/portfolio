import { useState } from "react";
import { LuLayoutGrid, LuPause, LuPlay } from "react-icons/lu";
import { certifications } from "../../../data/certifications";
import type { CertificationCategory, CertificationItem } from "../../../types";
import { linkProps } from "../content";

const tabs: { id: CertificationCategory; label: string }[] = [
  { id: "credential", label: "Credentials" },
  { id: "competition", label: "Competitions" },
];

/** Seconds each certificate spends crossing the screen. Longer lists scroll for longer, at the same speed. */
const SECONDS_PER_CARD = 5.5;

function CertLinks({ c }: { c: CertificationItem }) {
  return (
    <div className="clinks">
      <a href={c.image} {...linkProps(c.image ?? "")}>
        View
      </a>
      {c.extra && (
        <a href={c.extra.image} {...linkProps(c.extra.image)}>
          {c.extra.label}
        </a>
      )}
      {c.verifyUrl && (
        <a href={c.verifyUrl} {...linkProps(c.verifyUrl)}>
          Verify ↗
        </a>
      )}
    </div>
  );
}

/** One slide: the certificate on top, its details revealed over it while the slideshow is paused on it. */
function Slide({ c }: { c: CertificationItem }) {
  return (
    <article className="cslide">
      <a className="cslide-img" href={c.image} {...linkProps(c.image ?? "")} aria-label={`Open certificate: ${c.name}`}>
        <img src={c.thumb} alt="" loading="lazy" decoding="async" />
      </a>
      <div className="cslide-cap">
        {c.year && <small>{c.year}</small>}
        <b>{c.name}</b>
      </div>
      <div className="cslide-detail">
        {c.year && <small>{c.year}</small>}
        <b>{c.name}</b>
        <p>
          {c.issuer}
          {c.note ? `. ${c.note}` : ""}
        </p>
        <CertLinks c={c} />
      </div>
    </article>
  );
}

function Certificates() {
  const [tab, setTab] = useState<CertificationCategory>("credential");
  const [expanded, setExpanded] = useState(false);
  const [paused, setPaused] = useState(false);

  const inTab = certifications.filter((c) => c.category === tab);
  const withImage = inTab.filter((c) => c.image);
  const textOnly = inTab.filter((c) => !c.image);

  return (
    <section className="certs-sec" id="certificates">
      <div className="wrap">
        <div className="shead rv">
          <span className="label center">Certificates</span>
          <h2>
            Proof, not just <em>claims</em>
          </h2>
          <p>Hover a certificate to pause the slideshow and read its details. Where the issuer offers verification, there is a link to check it yourself.</p>
        </div>

        <div className="ctabs" role="group" aria-label="Certificate type">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className="ctab"
              aria-pressed={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setExpanded(false);
              }}
            >
              {t.label} ({certifications.filter((c) => c.category === t.id).length})
            </button>
          ))}
        </div>

        {!expanded && withImage.length > 0 && (
          <div className="cshow">
            <div
              className={`cmarq${paused ? " is-paused" : ""}`}
              role="region"
              aria-roledescription="carousel"
              aria-label={`${tab === "credential" ? "Credentials" : "Competition"} certificates`}
              style={{ ["--dur" as string]: `${Math.max(withImage.length, 6) * SECONDS_PER_CARD}s` }}
            >
              <div className="ctrack">
                {withImage.map((c) => (
                  <Slide key={c.id} c={c} />
                ))}
                {/* A second copy makes the loop seamless. It is hidden from assistive tech and the tab order. */}
                {withImage.map((c) => (
                  <div key={`${c.id}-dup`} className="cdup" aria-hidden="true" inert>
                    <Slide c={c} />
                  </div>
                ))}
              </div>
            </div>
            <div className="cshow-bar">
              <button type="button" className="cpause" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
                {paused ? <LuPlay aria-hidden="true" /> : <LuPause aria-hidden="true" />}
                {paused ? "Play slideshow" : "Pause slideshow"}
              </button>
              <span className="chint">Hover a certificate to stop it and see the details</span>
            </div>
          </div>
        )}

        {expanded && (
          <div className="cgrid">
            {withImage.map((c) => (
              <article key={c.id} className="cert">
                <a className="cthumb" href={c.image} {...linkProps(c.image ?? "")} aria-label={`Open certificate: ${c.name}`}>
                  <img src={c.thumb} alt="" loading="lazy" decoding="async" />
                </a>
                <div className="cmeta">
                  {c.year && <small>{c.year}</small>}
                  <b>{c.name}</b>
                  <p>
                    {c.issuer}
                    {c.note ? `. ${c.note}` : ""}
                  </p>
                  <CertLinks c={c} />
                </div>
              </article>
            ))}
          </div>
        )}

        {withImage.length > 0 && (
          <div className="cmore">
            <button type="button" className="btn" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Back to slideshow" : `Show all ${withImage.length}`}
              {!expanded && <LuLayoutGrid aria-hidden="true" className="cmore-ic" />}
            </button>
          </div>
        )}

        {textOnly.length > 0 && (
          <div className="also">
            <h3>Also completed</h3>
            <ul>
              {textOnly.map((c) => (
                <li key={c.id}>
                  {c.name}
                  <span>{c.issuer}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

export default Certificates;
