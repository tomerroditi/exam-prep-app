import { useRef, useState } from "react";
import { MEM } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";
import { Html, WordList } from "../../../components/ui";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { record, shuffle, useTimers, type Tally } from "../util";

const PAIRS = 6;
const SIDE_COLORS = ["#7c3aed", "#0e7490"];

export default function Memory({ level, onFinish, onHelp }: ActivityProps) {
  const [pairs] = useState(() => shuffle(MEM[level]).slice(0, PAIRS));
  const [cards] = useState(() =>
    shuffle(
      pairs.flatMap((p, pair) => [
        { w: p[0], side: 0, pair },
        { w: p[1], side: 1, pair },
      ]),
    ),
  );
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const locked = useRef(false);
  const tally = useRef<Tally>({});
  const after = useTimers();
  const cheer = usePlayFx();

  function flip(idx: number, el: Element) {
    if (locked.current || open.includes(idx) || done.has(cards[idx].pair)) return;
    if (open.length === 0) return setOpen([idx]);
    const first = cards[open[0]];
    const second = cards[idx];
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (first.pair === second.pair) {
      // Only a found pair is celebrated: turning over two cards that do not match is how the game is played, not a mistake.
      cheer.right(el);
      record(tally.current, "number", true);
      const nextDone = new Set(done).add(first.pair);
      setDone(nextDone);
      setOpen([]);
      if (nextDone.size === PAIRS)
        after(
          () =>
            onFinish({
              correct: PAIRS,
              total: PAIRS,
              score: Math.max(0, Math.min(100, 100 - (nextMoves - PAIRS) * 5)),
              topics: tally.current,
              extra: (
                <div className="tip blue">
                  <Html as="span" html={c("memory.done", { moves: nextMoves })} />
                  <WordList words={pairs.map((p) => `${p[0]} ← ${p[1]}`)} />
                </div>
              ),
            }),
          700,
        );
    } else {
      setOpen([open[0], idx]);
      locked.current = true;
      after(() => {
        setOpen([]);
        locked.current = false;
      }, 1000);
    }
  }

  return (
    <div className="card">
      <div className="row">
        <div>
          <b>{c("memory.prompt")}</b>
          <div className="sub">{c("memory.hint")}</div>
        </div>
        <button type="button" className="btn help" onClick={() => onHelp("number")}>
          {c("q.help")}
        </button>
      </div>
      <div className="hud">
        <div>
          🔁 <span>{moves}</span>
          <small>{c("memory.moves")}</small>
        </div>
        <div>
          ✅ <span>{done.size}</span>/{PAIRS}
          <small>{c("memory.pairs")}</small>
        </div>
      </div>
      <div className="mem">
        {cards.map((card, idx) => {
          const shown = open.includes(idx) || done.has(card.pair);
          return (
            <button key={idx} type="button" className={`mc ${shown ? "open" : ""} ${done.has(card.pair) ? "done" : ""}`} style={{ ["--k" as string]: SIDE_COLORS[card.side] }} onClick={(e) => flip(idx, e.currentTarget)}>
              {shown ? (
                <>
                  {card.w}
                  <small>{c(card.side ? "memory.plural" : "memory.singular")}</small>
                </>
              ) : (
                "?"
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
