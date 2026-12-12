import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useRewards } from "../rewards/RewardsProvider";
import type { BonusGameProps } from "./types";
import { useBonusRound } from "./useBonusRound";

const TREASURES = ["💎", "👑", "🪙", "🏺", "💍", "🗝️", "🔱", "📿", "🧭", "🪙", "💎", "👑"];

function shuffled<T>(input: readonly T[]): T[] {
  const list = input.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** The child chooses where to dig; a right answer finds what is buried there, a wrong one finds a shell. */
export default function Treasure(props: BonusGameProps) {
  const { t } = useTranslation();
  const { cue } = useRewards();
  const spots = props.round.length;
  const [buried] = useState(() => shuffled(TREASURES).slice(0, spots));
  /** The spots in the order they were dug: the n-th one got the round's n-th question. */
  const [order, setOrder] = useState<number[]>([]);
  const [digging, setDigging] = useState<number | null>(null);
  const game = useBonusRound(props, () => setDigging(null));
  const found = order.filter((_, n) => game.results[n]).map((spot) => buried[spot]);

  return (
    <div className="bonus-stage">
      <div className="scene island">
        <div className="digs">
          {buried.map((treasure, spot) => {
            const n = order.indexOf(spot);
            const result = n < 0 ? undefined : game.results[n];
            const label = result === undefined ? t(spot === digging ? "bonus.treasure.digging" : "bonus.treasure.spot", { n: spot + 1 }) : t(result ? "bonus.treasure.spotFound" : "bonus.treasure.spotEmpty", { n: spot + 1 });
            return (
              <button
                key={spot}
                type="button"
                className={`dig ${result === true ? "found" : result === false ? "empty" : ""} ${spot === digging && result === undefined ? "now" : ""}`}
                aria-label={label}
                disabled={n >= 0 || digging !== null}
                onClick={() => {
                  cue("tap");
                  setOrder((list) => [...list, spot]);
                  setDigging(spot);
                }}
              >
                <span aria-hidden="true">{result === true ? treasure : result === false ? "🐚" : spot === digging ? "⛏️" : "✕"}</span>
              </button>
            );
          })}
        </div>
        <div className="chest" role="status">
          <span aria-hidden="true">🧰</span> {found.length ? <span aria-hidden="true">{found.join(" ")}</span> : null}
          <span className="sr-only">{t("bonus.treasure.found", { count: found.length })}</span>
        </div>
      </div>
      <div className="card">
        {digging === null ? (
          <div className="bonus-wait">
            <div className="big" aria-hidden="true">
              ⛏️
            </div>
            <b>{t(order.length ? "bonus.treasure.pickNext" : "bonus.treasure.pickFirst")}</b>
            <div className="sub">{t("bonus.treasure.left", { count: spots - order.length })}</div>
          </div>
        ) : (
          game.card
        )}
      </div>
    </div>
  );
}
