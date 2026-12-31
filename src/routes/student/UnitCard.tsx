import type { ReactNode } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../app/session";
import { levelLabel } from "../../app/labels";
import { Content } from "../../components/ui";
import type { Session } from "../../data";
import { isUnlocked, passedCount } from "../../domain/progress";
import type { UnitDef } from "../../units/registry";

/**
 * One unit on the student home: a big drawing over a cloud that holds its name and the child's path
 * through its levels. A stop is a
 * star once its level is done, a flag where the child is now, and a lock until it opens. A unit
 * with one level has a stop for each activity it takes to finish it. `art` is the drawing
 * over the cloud: a balloon, or a building for a unit whose levels are floors.
 */
export default function UnitCard({ session, unit, unlockAll, art, icon }: { session: Session; unit: UnitDef; unlockAll: boolean; art: ReactNode; icon?: string }) {
  const { t } = useTranslation();
  const { progress } = useMyProgress(session, unit.id, unit.rules);
  const { levelCount, need } = unit.rules;
  // Finishing a unit means passing `need` activities on every level, so that is what is counted.
  const total = levelCount * need;
  const perLevel = Array.from({ length: levelCount }, (_, level) => Math.min(need, passedCount(progress, level, unit.rules)));
  const done = perLevel.reduce((a, b) => a + b, 0);
  const current = perLevel.findIndex((n) => n < need);
  const stops: { state: string; label: string }[] =
    levelCount === 1
      ? Array.from({ length: need }, (_, i) => ({ state: i < done ? "done" : i === done ? "here" : "open", label: "" }))
      : perLevel.map((n, level) => {
          const open = isUnlocked(progress, level, unit.rules, unlockAll);
          return { state: n >= need ? "done" : level === current && open ? "here" : open ? "open" : "locked", label: levelLabel(t, level, unit.levelName) };
        });
  return (
    <Link to={`/unit/${unit.id}`} className="unit-float" style={{ ["--c" as string]: unit.color, ["--bg" as string]: unit.bg }}>
      {art}
      <span className="unit-cloud">
        <Content locale={unit.contentLocale} dir={unit.contentDir}>
          <h3>
            {icon && <span aria-hidden="true">{icon} </span>}
            {unit.title()}
          </h3>
          <p>{unit.subtitle()}</p>
        </Content>
        {/* The sentence below says the same thing in words, so the drawing is hidden from screen readers. */}
        <span className="path" aria-hidden="true">
          {stops.map(({ state, label }, i) => (
            <span key={i} className={`stop ${state}`} title={label}>
              <i>{state === "done" ? "⭐" : state === "locked" ? "🔒" : state === "here" ? "🚩" : "·"}</i>
            </span>
          ))}
          <span className={`stop ${done >= total ? "done" : "locked"}`}>
            <i>🏆</i>
          </span>
        </span>
        <small>{done >= total ? t("studentHome.unitDone") : t("studentHome.unitProgress", { n: done, total })}</small>
      </span>
    </Link>
  );
}
