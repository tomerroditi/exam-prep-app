import type { ComponentType } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../../app/session";
import { Content } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, MEDIA, UNIT_ID } from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import { isUnlocked, passedCount } from "../../../domain/progress";
import type { UnitPagesProps } from "../../types";
import { LEVEL_COUNT } from "../config";
import { RULES } from "../rules";
import { Floor1, Floor2, Floor3, Floor4, type FloorProps } from "./Floors";

const FLOORS: ComponentType<FloorProps>[] = [Floor1, Floor2, Floor3, Floor4];

/**
 * The building: a map of its four floors, floor 1 first as on the author's site, and each floor's page. The open floor
 * is in the address (`?level=`), so the kit's play screen comes back to the floor it was opened
 * from. A floor opens when the one below it is finished.
 */
export default function BuildingHome({ session, base, unlockAll }: UnitPagesProps) {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const { progress, isPending } = useMyProgress(session, UNIT_ID, RULES);
  if (isPending) return <p className="sub">{t("common.loading")}</p>;

  const floors = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
  const open = (floor: number) => isUnlocked(progress, floor, RULES, unlockAll);
  const done = (floor: number) => passedCount(progress, floor, RULES) >= RULES.need;
  const wanted = params.has("level") ? Number(params.get("level")) : -1;
  const floor = Number.isInteger(wanted) && wanted >= 0 && wanted < LEVEL_COUNT && open(wanted) ? wanted : -1;
  const toMap = () => setParams({});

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

  return (
    <Content className="b5" locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
      <div className="top">
        <div>
          <span className="tag">{c("unit.tag")}</span>
          <h1>🏢 {c("unit.title")}</h1>
          <div className="sub">{c("unit.intro")}</div>
        </div>
      </div>
      <figure className="b5-figure b5-picture">
        <img src={MEDIA.building} alt={c("unit.pictureAlt")} width={800} height={653} />
        <figcaption className="sub">{c("unit.pictureCaption")}</figcaption>
      </figure>
      <nav className="b5-building" aria-label={c("floors.mapLabel")}>
        <div className="b5-roof" aria-hidden="true">
          <span className="b5-flag">🚩</span>
        </div>
        {floors.map((f) => {
          const inner = (unlocked: boolean) => (
            <>
              <span className="num" aria-hidden="true">
                {unlocked ? f + 1 : "🔒"}
              </span>
              <span className="text">
                <b>{c(`floors.${f}.title`)}</b>
                <small>{unlocked ? c(`floors.${f}.subtitle`) : c(`floors.locked.${f}`)}</small>
              </span>
            </>
          );
          // As on the author's site: a locked floor is not a button at all, only its lock note.
          return open(f) ? (
            <button key={f} type="button" className={`b5-floor f${f}`} onClick={() => setParams({ level: String(f) })}>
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
}
