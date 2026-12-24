import { useRef, useState, type ReactNode } from "react";
import type { TopicTally } from "../../data/types";
import { usePlayFx } from "../../rewards/PlayFx";
import { useKit } from "./context";
import type { ActivityProps } from "./types";
import { pick, record, shuffle, useTimers } from "./util";

const SIDE_COLORS = ["#7c3aed", "#0e7490"];

/**
 * A memory game: turn two cards over and find the pairs. The unit gives the pairs and says how
 * the number of tries becomes a score. The kit's strings are under `memory.*` (`moves`, `pairs`).
 */
export default function MemoryGame({
  pairs,
  topic,
  prompt,
  hint,
  sideLabels,
  score,
  foundNote,
  review,
  helpTopic,
  onFinish,
  onHelp,
}: ActivityProps & {
  pairs: readonly (readonly [string, string])[];
  /** The topic a found pair is tallied under. */
  topic: string;
  prompt: string;
  hint?: string;
  /** What each side of a pair is, shown under the word on an open card. */
  sideLabels?: [string, string];
  score: (moves: number, pairs: number) => number;
  /** What to say when a pair is found, e.g. "עטו = העט שלו". */
  foundNote?: (pair: readonly [string, string]) => string;
  /** A review for the result screen. */
  review?: (moves: number) => ReactNode;
  helpTopic?: string;
}) {
  const { c, cList, helpHtml } = useKit();
  const [cards] = useState(() => shuffle(pairs.flatMap((p, pair) => [0, 1].map((side) => ({ w: p[side], side, pair })))));
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [found, setFound] = useState<{ praise: string; note: string } | null>(null);
  const locked = useRef(false);
  const tally = useRef<Record<string, TopicTally>>({});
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
      // Only a found pair is celebrated, with a sound of its own: turning over two cards that do not match is how the game is played, not a mistake.
      cheer.right(el, "pair");
      record(tally.current, topic, true);
      const nextDone = new Set(done).add(first.pair);
      setDone(nextDone);
      setOpen([]);
      if (foundNote) setFound({ praise: pick(cList("q.praise")), note: foundNote(pairs[first.pair]) });
      if (nextDone.size === pairs.length)
        after(() => onFinish({ correct: pairs.length, total: pairs.length, score: Math.max(0, Math.min(100, score(nextMoves, pairs.length))), topics: tally.current, extra: review?.(nextMoves) }), foundNote ? 1200 : 700);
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
          <b>{prompt}</b>
          {hint && <div className="sub">{hint}</div>}
        </div>
        {helpHtml && helpTopic && (
          <button type="button" className="btn help" onClick={() => onHelp(helpTopic)}>
            {c("q.help")}
          </button>
        )}
      </div>
      <div className="hud">
        <div>
          🔁 <span>{moves}</span>
          <small>{c("memory.moves")}</small>
        </div>
        <div>
          ✅ <span>{done.size}</span>/{pairs.length}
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
                  {sideLabels && <small>{sideLabels[card.side]}</small>}
                </>
              ) : (
                "?"
              )}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {found && (
          <div className="feedback ok">
            <b>{found.praise}</b> {found.note}
          </div>
        )}
      </div>
    </div>
  );
}
