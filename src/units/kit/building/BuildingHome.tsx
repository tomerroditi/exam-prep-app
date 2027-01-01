import { useState } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../../app/session";
import { BookBuildingFront } from "../../../art/BookBuilding";
import roof from "../../../art/book-roof.svg";
import { Content } from "../../../components/ui";
import { isUnlocked, passedCount } from "../../../domain/progress";
import { useRewards } from "../../../rewards/RewardsProvider";
import type { UnitPagesProps } from "../../types";
import { useTimers } from "../util";
import { useBuilding } from "./context";

/** How long the doors take to open before the page goes inside. */
const DOORS_MS = 650;

/**
 * A building in three places: outside, where its doors open; inside, where its four floors are the
 * stacked books, floor 1 at the bottom; and each floor's page. Where the child is stays in the address
 * (`?inside`, `?level=`), so Back works and the kit's play screen comes back to the floor it was
 * opened from. A floor opens when the one below it is finished.
 */
export default function BuildingHome({ session, base, unlockAll }: UnitPagesProps) {
  const { t } = useTranslation();
  const def = useBuilding();
  const { c, rules: RULES, locale: CONTENT_LOCALE, dir: CONTENT_DIR } = def.kit;
  const FLOORS = def.floors;
  const LEVEL_COUNT = RULES.levelCount;
  const [params, setParams] = useSearchParams();
  const [entering, setEntering] = useState(false);
  const [opening, setOpening] = useState<number | null>(null);
  const { cue } = useRewards();
  const later = useTimers();
  const { progress, isPending } = useMyProgress(session, def.kit.id, RULES);
  if (isPending) return <p className="sub">{t("common.loading")}</p>;

  const floors = Array.from({ length: LEVEL_COUNT }, (_, i) => i).reverse();
  const open = (floor: number) => isUnlocked(progress, floor, RULES, unlockAll);
  const done = (floor: number) => passedCount(progress, floor, RULES) >= RULES.need;
  const wanted = params.has("level") ? Number(params.get("level")) : -1;
  const floor = Number.isInteger(wanted) && wanted >= 0 && wanted < LEVEL_COUNT && open(wanted) ? wanted : -1;
  const toMap = () => setParams({ inside: "1" });
  const enter = () => {
    if (entering) return;
    cue("door", 20);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return toMap();
    setEntering(true);
    later(() => {
      setEntering(false);
      toMap();
    }, DOORS_MS);
  };

  // The floor's own door opens with its sound, and then the page goes in.
  const enterFloor = (f: number) => {
    if (opening !== null) return;
    cue("door", 20);
    const go = () => setParams({ level: String(f) });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    setOpening(f);
    later(() => {
      setOpening(null);
      go();
    }, DOORS_MS);
  };

  if (floor >= 0) {
    const Floor = FLOORS[floor];
    return (
      <Content className="b5" locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <div className="row" style={{ marginBlockEnd: 12 }}>
          <div>
            <span className="tag">🏢 {c("unit.title")}</span>
            <h1>{c(`floors.${floor}.heading`)}</h1>
          </div>
          <button type="button" className="btn home" onClick={toMap}>
            {c("floors.toBuilding")}
          </button>
        </div>
        <Floor session={session} base={base} done={done(floor)} />
        <div className="footer">
          <button type="button" className="btn home" onClick={toMap}>
            {c("floors.toBuilding")}
          </button>
        </div>
        <p className="sub b5-credit">{c("unit.credit")}</p>
      </Content>
    );
  }

  if (params.has("inside"))
    return (
      <Content className="b5" locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <div className="row" style={{ marginBlockEnd: 12 }}>
          <div>
            <span className="tag">{c("unit.title")}</span>
            <h1>{t("building.pickFloor")}</h1>
          </div>
          <button type="button" className="btn home" onClick={() => setParams({})}>
            {t("building.leave")}
          </button>
        </div>
        <nav className="b5-inside" aria-label={c("floors.mapLabel")}>
          <img className="b5-roof" src={roof} alt="" width={306} height={128} />
          {floors.map((f) => {
            const inner = (unlocked: boolean) => (
              <>
                {unlocked ? (
                  <span className={`b5-fdoor ${opening === f ? "open" : ""}`} aria-hidden="true">
                    <span>{f + 1}</span>
                  </span>
                ) : (
                  <span className="num" aria-hidden="true">
                    🔒
                  </span>
                )}
                <span className="text">
                  <b>{c(`floors.${f}.title`)}</b>
                  <small>{unlocked ? c(`floors.${f}.subtitle`) : c(`floors.locked.${f}`)}</small>
                </span>
                {done(f) && (
                  <span className="b5-done" aria-hidden="true">
                    ⭐
                  </span>
                )}
              </>
            );
            // As on the author's site: a locked floor is not a button at all, only its lock note.
            return open(f) ? (
              <button key={f} type="button" className={`b5-floor f${f}`} onClick={() => enterFloor(f)}>
                {inner(true)}
              </button>
            ) : (
              <div key={f} className={`b5-floor f${f} locked`} aria-disabled="true">
                {inner(false)}
              </div>
            );
          })}
        </nav>
        {unlockAll && <p className="sub">{t("home.unlockedByTeacher")}</p>}
        <div className="tip blue">
          <b>{c("unit.howTitle")}</b> {c("unit.how")}
        </div>
        <p className="sub b5-credit">{c("unit.credit")}</p>
      </Content>
    );

  return (
    <Content className="b5" locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
      <div className="b5-street">
        <span className="tag">{c("unit.tag")}</span>
        <h1>{c("unit.title")}</h1>
        <button type="button" className="b5-enter" onClick={enter}>
          <BookBuildingFront open={entering} />
          <span className="b5-enter-label">{t("building.enter")}</span>
        </button>
      </div>
      <p className="card">{c("unit.intro")}</p>
      <p className="sub b5-credit">{c("unit.credit")}</p>
    </Content>
  );
}
