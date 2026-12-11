import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { LuMail } from "react-icons/lu";
import { profile } from "../../../data/profile";
import { linkProps, photos } from "../content";

/** Profile links shown as round icon buttons under the intro. The PDF and the section links already live in the header. */
const socials = [
  { label: "Email", href: `mailto:${profile.email}`, Icon: LuMail },
  { label: "GitHub", href: profile.github, Icon: FaGithub },
  { label: "LinkedIn", href: profile.linkedin, Icon: FaLinkedinIn },
];

/** The full name on two lines, the family part on the second: "S. M. Shuaib" / "Islam Sayad". */
const nameWords = profile.name.split(/\s+/);
const nameLines = [nameWords.slice(0, -2).join(" "), nameWords.slice(-2).join(" ")];

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <span className="label">Portfolio</span>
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
        <ul className="hero-social" aria-label="My profiles">
          {socials.map(({ label, href, Icon }) => (
            <li key={label}>
              <a className="xi" href={href} {...linkProps(href)} aria-label={label}>
                <Icon className="xi-main" aria-hidden="true" />
                <span className="xi-tip" aria-hidden="true">
                  {label}
                </span>
              </a>
            </li>
          ))}
        </ul>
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
