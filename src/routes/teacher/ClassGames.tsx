import type { CSSProperties } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useClassBonusGames, useClassUnits, useSetClassBonusGame } from "../../app/session";
import { orderForGrade } from "../../domain/catalogue";
import { BONUS_GAMES } from "../../games/registry";
import { UNITS, unitById } from "../../units/registry";
import { useClassRoom } from "./ClassLayout";

/** The Games tab: which bonus games this class gets, and a way to try each one first. */
export default function ClassGames() {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const games = useClassBonusGames(classRoom.id);
  const classUnits = useClassUnits(classRoom.id);
  const setGame = useSetClassBonusGame(classRoom.id);
  // The unit to try the games with is in the address (`?unit=`), so Back and a reload keep it.
  const [params, setParams] = useSearchParams();

  if (games.isPending || classUnits.isPending) return <p className="sub">{t("common.loading")}</p>;

  // A game is tried with a unit's questions: the units that are on for the class, or failing that every unit, nearest grade first.
  const on = (classUnits.data ?? []).map((cu) => unitById(cu.unitId)).filter((u) => u !== undefined);
  const tryUnits = orderForGrade(on.length ? on : UNITS, classRoom.grade);
  // The address is user input: an unknown unit falls back to the first one.
  const tryUnit = tryUnits.find((u) => u.id === params.get("unit")) ?? tryUnits[0];

  return (
    <>
      <p className="sub">{t("classPage.gamesIntro")}</p>
      {(games.isError || setGame.isError) && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}
      {tryUnits.length > 1 && (
        <div className="field">
          <label htmlFor="try-unit">{t("classPage.tryWith")}</label>
          <select id="try-unit" className="text" value={tryUnit.id} onChange={(e) => setParams({ unit: e.target.value }, { replace: true, preventScrollReset: true })}>
            {tryUnits.map((u) => (
              <option key={u.id} value={u.id} lang={u.contentLocale} dir={u.contentDir}>
                {u.title()}
              </option>
            ))}
          </select>
        </div>
      )}
      {BONUS_GAMES.map((g) => (
        <div key={g.id} className="card game-row" style={{ "--c": g.color, "--bg": g.bg } as CSSProperties}>
          <span className="ic" aria-hidden="true">
            {g.icon}
          </span>
          <div>
            <h3>{t(`bonus.games.${g.id}.name`)}</h3>
            <div className="sub">{t(`bonus.games.${g.id}.teacher`)}</div>
            <div className="row" style={{ marginBlockStart: 6, justifyContent: "flex-start", flexWrap: "wrap" }}>
              <label className="check switch">
                <input type="checkbox" checked={games.data?.includes(g.id) ?? false} disabled={setGame.isPending} onChange={(e) => setGame.mutate({ gameId: g.id, on: e.target.checked })} />
                {t("classPage.gameOn")}
              </label>
              {tryUnit && (
                <Link to={`/teacher/class/${classRoom.id}/preview/${tryUnit.id}/bonus/${g.id}/0`} className="btn small">
                  {t("classPage.tryIt")}
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
