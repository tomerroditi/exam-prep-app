import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import type { BonusGameProps } from "./types";
import { useBonusRound } from "./useBonusRound";

const COLORS = ["#ff7aa2", "#7b61ff", "#ffb347", "#2ec4b6", "#6cc4f0", "#f15bb5", "#8ac926", "#ffd34d"];
// A real tower is never perfectly straight.
const LEAN = [0, 5, -4, 3, -6, 2, 6, -3, 4, -5, 1, -2];

/** Every right answer adds a floor. A wrong answer's block slips off and the tower stays as it is. At the goal a flag goes up. */
export default function Tower(props: BonusGameProps) {
  const { t } = useTranslation();
  const game = useBonusRound(props);
  const { goal, round } = props;
  const flagged = game.correct >= goal;

  return (
    <div className="bonus-stage">
      <div className="scene site" style={{ "--floors": round.length, "--goal": goal } as CSSProperties} aria-hidden="true">
        <span className="sun">☀️</span>
        <span className="crane">🏗️</span>
        <span className="goal-line">
          <i>🚩</i>
        </span>
        <div className="floors">
          {Array.from({ length: game.correct }, (_, k) => (
            <span key={k} className={`floor ${k === game.correct - 1 && game.lastOk === true ? "drop" : ""}`} style={{ "--c": COLORS[k % COLORS.length], "--lean": `${LEAN[k % LEAN.length]}px` } as CSSProperties} />
          ))}
          {game.lastOk === false && <span className="floor slip" style={{ "--c": "#c9cbe0", "--lean": "0px" } as CSSProperties} />}
          {flagged && <span className="flag">🚩</span>}
        </div>
        <span className="grass" />
      </div>
      <div className="card">
        <div className="bonus-hud" role="status">
          {flagged ? t("bonus.tower.flagged", { count: game.correct }) : t("bonus.tower.toGo", { count: goal - game.correct })}
        </div>
        {game.card}
      </div>
    </div>
  );
}
