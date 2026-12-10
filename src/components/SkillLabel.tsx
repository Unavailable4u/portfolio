import { iconsForSkill } from "../lib/skillIcons";

/** A skill name with its logo(s) in front. The icons are decorative: the name carries the meaning. */
function SkillLabel({ name }: { name: string }) {
  const icons = iconsForSkill(name);
  return (
    <span className="skill-label">
      {icons.length > 0 && (
        <span className="skill-icons" aria-hidden="true">
          {icons.map((Icon, i) => (
            <Icon key={i} className="skill-ic" />
          ))}
        </span>
      )}
      {name}
    </span>
  );
}

export default SkillLabel;
