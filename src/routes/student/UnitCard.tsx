import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../app/session";
import { Content } from "../../components/ui";
import type { Session } from "../../data";
import { isUnlocked, passedCount } from "../../domain/progress";
import type { UnitDef } from "../../units/registry";

/**
 * One unit on the student home: its name and the child's path through its levels. A stop is a
 * star once its level is done, a flag where the child is now, and a lock until it opens.
 */
export default function UnitCard({ session, unit, unlockAll }: { session: Session; unit: UnitDef; unlockAll: boolean }) {
  const { t } = useTranslation();
  const { progress } = useMyProgress(session, unit.id, unit.rules);
  const { levelCount, need } = unit.rules;
  // Finishing a unit means passing `need` activities on every level, so that is what is counted.
  const total = levelCount * need;
  const perLevel = Array.from({ length: levelCount }, (_, level) => Math.min(need, passedCount(progress, level, unit.rules)));
  const done = perLevel.reduce((a, b) => a + b, 0);
  const current = perLevel.findIndex((n) => n < need);
  return (
    <Link to={`/unit/${unit.id}`} className="act wide unit" style={{ ["--c" as string]: unit.color, ["--bg" as string]: unit.bg }}>
      <span className="ic" aria-hidden="true">
        {unit.icon}
      </span>
      <Content locale={unit.contentLocale} dir={unit.contentDir}>
        <h3>{unit.title()}</h3>
        <p>{unit.subtitle()}</p>
      </Content>
      {/* The sentence below says the same thing in words, so the drawing is hidden from screen readers. */}
      <div className="path" aria-hidden="true">
        {perLevel.map((n, level) => {
          const state = n >= need ? "done" : level === current && isUnlocked(progress, level, unit.rules, unlockAll) ? "here" : isUnlocked(progress, level, unit.rules, unlockAll) ? "open" : "locked";
          return (
            <span key={level} className={`stop ${state}`}>
              <i>{state === "done" ? "⭐" : state === "locked" ? "🔒" : state === "here" ? "🚩" : "·"}</i>
              <small>{t(`levels.${level}`)}</small>
            </span>
          );
        })}
        <span className={`stop ${done >= total ? "done" : "locked"}`}>
          <i>🏆</i>
          <small>{t("studentHome.finish")}</small>
        </span>
      </div>
      <small className="sub">{done >= total ? t("studentHome.unitDone") : t("studentHome.unitProgress", { n: done, total })}</small>
    </Link>
  );
}
