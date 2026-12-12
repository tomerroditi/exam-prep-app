import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import type { BonusGameProps } from "./types";
import { useBonusRound } from "./useBonusRound";

const STARS = [
  [12, 14], [78, 8], [30, 30], [88, 36], [8, 52], [62, 22], [46, 58], [92, 64], [20, 72], [70, 46],
];

/** Every right answer fires the rocket higher. At the goal it lands on the moon; after that each right answer collects a star. */
export default function Rocket(props: BonusGameProps) {
  const { t } = useTranslation();
  const game = useBonusRound(props);
  const { goal } = props;
  const landed = game.correct >= goal;
  const extra = Math.max(0, game.correct - goal);

  return (
    <div className="bonus-stage">
      <div className={`scene sky ${landed ? "landed" : ""}`} style={{ "--p": Math.min(1, game.correct / goal) } as CSSProperties} aria-hidden="true">
        {STARS.map(([x, y], k) => (
          <span key={k} className="twinkle" style={{ insetInlineStart: `${x}%`, insetBlockStart: `${y}%`, animationDelay: `${(k % 5) * 0.4}s` }}>
            ✦
          </span>
        ))}
        <span className="moon">🌕</span>
        <span className="collected">{"⭐".repeat(extra)}</span>
        <span className="cloud">☁️</span>
        <span className="earth" />
        <span className={`ship ${game.lastOk === true ? "boost" : game.lastOk === false ? "stall" : ""}`}>
          <b>🚀</b>
          <i>🔥</i>
        </span>
      </div>
      <div className="card">
        <div className="bonus-hud" role="status">
          {!landed ? t("bonus.rocket.toGo", { count: goal - game.correct }) : extra ? t("bonus.rocket.stars", { count: extra }) : t("bonus.rocket.landed")}
        </div>
        {game.card}
      </div>
    </div>
  );
}
