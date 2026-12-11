import { useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import ExperienceIconLinks from "../ExperienceIconLinks";
import { experience } from "../../../data/experience";
import { linkProps } from "../content";

function Experience() {
  // On phones only the first two roles are shown, with a faded peek of the third and a button on top of it.
  // On wider screens the CSS ignores this and shows every role.
  const [open, setOpen] = useState(false);
  const hiddenCount = Math.max(0, experience.length - 2);

  return (
    <section className="exp" id="experience">
      <div className="wrap">
        <div className="shead rv">
          <span className="label center">Experience</span>
          <h2>
            Roles &amp; <em>teams</em>
          </h2>
        </div>
        <div className={`tl${open ? " is-open" : ""}`}>
          {experience.map((role, i) => (
            <article key={`${role.org}-${role.role}`} className={`rv${i % 2 === 1 ? " d1" : ""}`}>
              <div className="when">
                {role.current && <i />}
                {role.dateRange}
              </div>
              <h3>{role.role}</h3>
              <p className="org">
                {role.orgUrl ? (
                  <a href={role.orgUrl} {...linkProps(role.orgUrl)}>
                    {role.org}
                  </a>
                ) : (
                  role.org
                )}{" "}
                · {role.location}
              </p>
              <ul>
                {role.bullets.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
              <ExperienceIconLinks links={role.links} />
            </article>
          ))}
          {hiddenCount > 0 && (
            <div className="more-fade">
              <button type="button" className="btn sm more-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                {open ? "Show less" : `Show ${hiddenCount} more`}
                <LuChevronDown aria-hidden="true" className="more-ic" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Experience;
