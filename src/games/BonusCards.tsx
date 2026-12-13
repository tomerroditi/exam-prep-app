import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import type { CSSProperties } from "react";
import { LevelChips, type LevelChip } from "../components/LevelChips";
import type { Progress } from "../domain/progress";
import { BONUS_GAMES, bonusActivityId } from "./registry";

/** The all-levels view: each card gets a button per level instead of opening one level. */
export interface BonusAllLevels {
  chips: (activityId: string) => LevelChip[];
  label: string;
  /** Opens the game at the chip's level by calling `go`, or explains why it cannot. */
  onPick: (activityId: string, chip: LevelChip, go: () => void) => void;
}

/** The bonus games that are on for the class, as cards on a unit's home page. Nothing when none is on. */
export function BonusCards({ bonusGames, base, level, progress, allLevels }: { bonusGames: string[]; base: string; level: number; progress: Progress; allLevels?: BonusAllLevels }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const games = BONUS_GAMES.filter((g) => bonusGames.includes(g.id));
  if (!games.length) return null;
  return (
    <section className="bonus-cards">
      <h2>{t("bonus.title")}</h2>
      <p className="sub">{t("bonus.intro")}</p>
      <div className="acts">
        {games.map((g) => {
          const style = { "--c": g.color, "--bg": g.bg } as CSSProperties;
          const face = (
            <>
              <span className="ic" aria-hidden="true">
                {g.icon}
              </span>
              <h3>{t(`bonus.games.${g.id}.name`)}</h3>
              <p>{t(`bonus.games.${g.id}.desc`)}</p>
            </>
          );
          const id = bonusActivityId(g.id);
          if (allLevels) {
            return (
              <div key={g.id} className="act game" style={style}>
                {face}
                <LevelChips chips={allLevels.chips(id)} label={allLevels.label} onPick={(chip) => allLevels.onPick(id, chip, () => void navigate(`${base}/bonus/${g.id}/${chip.level}`))} />
              </div>
            );
          }
          const best = progress.best[level]?.[id];
          return (
            <Link key={g.id} to={`${base}/bonus/${g.id}/${level}`} className="act game" style={style}>
              {best !== undefined && <span className="score">{best}%</span>}
              {face}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
