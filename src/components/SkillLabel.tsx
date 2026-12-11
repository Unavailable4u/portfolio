import { brandIconsForSkill, iconsForSkill } from "../lib/skillIcons";

interface SkillLabelProps {
  name: string;
  /** Show each logo in its own brand colours instead of letting the theme colour it. */
  colored?: boolean;
}

/** A skill name with its logo(s) in front. The icons are decorative: the name carries the meaning. */
function SkillLabel({ name, colored = false }: SkillLabelProps) {
  const icons = colored ? brandIconsForSkill(name) : iconsForSkill(name);
  return (
    <span className="skill-label">
      {icons.length > 0 && (
        <span className="skill-icons" aria-hidden="true">
          {colored
            ? brandIconsForSkill(name).map((icon, i) =>
                icon.kind === "img" ? (
                  <img key={i} className="skill-ic skill-ic--brand" src={icon.src} alt="" width={20} height={20} loading="lazy" decoding="async" />
                ) : (
                  <icon.Icon key={i} className="skill-ic skill-ic--brand" style={{ color: icon.color }} />
                ),
              )
            : iconsForSkill(name).map((Icon, i) => <Icon key={i} className="skill-ic" />)}
        </span>
      )}
      <span className="skill-name">{name}</span>
    </span>
  );
}

export default SkillLabel;
