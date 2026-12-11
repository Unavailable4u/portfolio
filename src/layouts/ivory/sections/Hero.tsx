import { profile } from "../../../data/profile";
import { portfolioPdf } from "../../../lib/cv";
import { photos } from "../content";
import Icon from "../Icon";

/** The full name on two lines, the family part on the second: "S. M. Shuaib" / "Islam Sayad". */
const nameWords = profile.name.split(/\s+/);
const nameLines = [nameWords.slice(0, -2).join(" "), nameWords.slice(-2).join(" ")];

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <span className="label">AI Systems Builder</span>
        <h1 aria-label={profile.name}>
          <span aria-hidden="true">{nameLines[0]}</span>
          <span aria-hidden="true">{nameLines[1]}</span>
        </h1>
        <p className="sub">
          Building AI systems that <em>hold up</em> — from multi-agent software to signal research.
        </p>
        <p className="lead">
          I'm an ETE student at RUET who builds end to end: a 70+ agent workspace, a governed code-evolution framework,
          and a lightweight radio-signal classifier now under peer review.
        </p>
        <div className="actions">
          <a className="btn" href="#work">
            View my work{" "}
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </a>
          <a className="tlink" href="#research">
            Read the research
          </a>
          <a className="tlink tlink-dl" href={portfolioPdf.file} download>
            <Icon name="download" /> Portfolio PDF
          </a>
        </div>
      </div>
      <div className="hero-media">
        <img src={photos.portrait} alt={photos.portraitAlt} width={825} height={1100} fetchPriority="high" />
        <div className="hero-frame" aria-hidden="true" />
        <div className="hero-tag">
          <b>{profile.shortName}</b>
          ETE · RUET
          <br />
          {profile.location}
        </div>
      </div>
    </section>
  );
}

export default Hero;
