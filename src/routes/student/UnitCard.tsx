import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../app/session";
import { Content } from "../../components/ui";
import type { Session } from "../../data";
import { passedCount } from "../../domain/progress";
import type { UnitDef } from "../../units/registry";

/** One unit on the student home: its name and how far the child has got in it. */
export default function UnitCard({ session, unit }: { session: Session; unit: UnitDef }) {
  const { t } = useTranslation();
  const { progress } = useMyProgress(session, unit.id, unit.rules);
  const { levelCount, need } = unit.rules;
  // Finishing a unit means passing `need` activities on every level, so that is what the meter counts.
  const total = levelCount * need;
  const done = Array.from({ length: levelCount }, (_, level) => Math.min(need, passedCount(progress, level, unit.rules))).reduce((a, b) => a + b, 0);
  return (
    <Link to={`/unit/${unit.id}`} className="act wide unit" style={{ ["--c" as string]: unit.color, ["--bg" as string]: unit.bg }}>
      <span className="ic" aria-hidden="true">
        {unit.icon}
      </span>
      <Content locale={unit.contentLocale} dir={unit.contentDir}>
        <h3>{unit.title()}</h3>
        <p>{unit.subtitle()}</p>
      </Content>
      <div className="meter">
        <i style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <small className="sub">{done >= total ? t("studentHome.unitDone") : t("studentHome.unitProgress", { n: done, total })}</small>
    </Link>
  );
}
