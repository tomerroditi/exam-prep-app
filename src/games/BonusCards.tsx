import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import type { CSSProperties } from "react";
import type { Progress } from "../domain/progress";
import { BONUS_GAMES, bonusActivityId } from "./registry";

/** The bonus games that are on for the class, as cards on a unit's home page. Nothing when none is on. */
export function BonusCards({ bonusGames, base, level, progress }: { bonusGames: string[]; base: string; level: number; progress: Progress }) {
  const { t } = useTranslation();
  const games = BONUS_GAMES.filter((g) => bonusGames.includes(g.id));
  if (!games.length) return null;
  return (
    <section className="bonus-cards">
      <h2>{t("bonus.title")}</h2>
      <p className="sub">{t("bonus.intro")}</p>
      <div className="acts">
        {games.map((g) => {
          const best = progress.best[level]?.[bonusActivityId(g.id)];
          return (
            <Link key={g.id} to={`${base}/bonus/${g.id}/${level}`} className="act game" style={{ "--c": g.color, "--bg": g.bg } as CSSProperties}>
              <span className="ic" aria-hidden="true">
                {g.icon}
              </span>
              {best !== undefined && <span className="score">{best}%</span>}
              <h3>{t(`bonus.games.${g.id}.name`)}</h3>
              <p>{t(`bonus.games.${g.id}.desc`)}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
