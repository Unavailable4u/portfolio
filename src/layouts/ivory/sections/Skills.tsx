import { useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import SkillLabel from "../../../components/SkillLabel";
import { skills } from "../../../data/skills";
import { skillTitles } from "../content";

function Skills() {
  // On phones the tools start as a compact wall of logos; the button opens the full lists with names.
  // On wider screens the CSS ignores this and always shows the full lists.
  const [open, setOpen] = useState(false);

  return (
    <section className="skills" id="skills">
      <div className="wrap">
        <div className="shead rv">
          <span className="label center">Skills</span>
          <h2>
            Tools I <em>reach for</em>
          </h2>
        </div>
        <div className={`sk3${open ? " is-open" : ""}`}>
          {skills.map((tier, i) => (
            <div key={tier.label} className={`rv${i === 0 ? " core" : ""}${i > 0 ? ` d${i}` : ""}`}>
              <h3>
                <small>{tier.label}</small>
                {skillTitles[tier.label] ?? tier.description}
              </h3>
              <ul>
                {tier.items.map((item) => (
                  <li key={item}>
                    <SkillLabel name={item} colored />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="more-fade">
            <button type="button" className="btn sm more-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? "Show fewer details" : "Show all tools"}
              <LuChevronDown aria-hidden="true" className="more-ic" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Skills;
