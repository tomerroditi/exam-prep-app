import { useRef, useState, type CSSProperties } from "react";
import type { TopicTally } from "../../../data/types";
import { Html } from "../../../components/ui";
import { usePlayFx } from "../../../rewards/PlayFx";
import { useKit } from "../context";
import type { ActivityProps } from "../types";
import { record, useTimers } from "../util";
import type { Fish, FishRound } from "./types";
import type { ArcadeConfig } from "./types";

const FISH_COLORS = ["#ff7a59", "#7b61ff", "#2ec4b6", "#f15bb5", "#3a86ff", "#f59e0b"];
/** Seconds a fish takes to cross, and ms between fish, by level. */
const SPEED = [
  { d: 11, gap: 1900 },
  { d: 9, gap: 1600 },
  { d: 7.6, gap: 1350 },
];

type Swimmer = Fish & { k: number; state: "swim" | "got" | "bad" };

/** Three rounds: fish with words swim by, and the child catches only those of the round's group. */
export default function Fishing({ config, level, onFinish, onHelp }: ActivityProps & { config: ArcadeConfig }) {
  const { c } = useKit();
  const cheer = usePlayFx();
  const later = useTimers();
  const [rounds] = useState<FishRound[]>(() => config.fish(level));
  const total = rounds.reduce((n, r) => n + r.list.filter((f) => f.ok).length, 0);
  const [r, setR] = useState(0);
  const [swimming, setSwimming] = useState(false);
  const [fish, setFish] = useState<Swimmer[]>([]);
  const [hits, setHits] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const tally = useRef<Record<string, TopicTally>>({});
  const game = useRef({ hits: 0, wrong: [] as Fish[], missed: [] as Fish[], left: 0, r: 0, done: new Set<number>() });
  const cfg = SPEED[level];
  const round = rounds[r];
  const topic = round.help;

  const finish = () => {
    const g = game.current;
    const list = (a: Fish[]) => (
      <div className="wordlist">
        {a.map((f, k) => (
          <span key={k}>
            {f.w} – {f.lab}
          </span>
        ))}
      </div>
    );
    onFinish({
      correct: g.hits,
      total,
      score: Math.round((g.hits / (total + g.wrong.length)) * 100),
      topics: tally.current,
      extra: (
        <div className="end-text" style={{ marginBlockStart: 10 }}>
          {g.missed.length > 0 && (
            <div className="tip">
              <b>{c("arcade.fish.missed")}</b>
              {list(g.missed)}
            </div>
          )}
          {g.wrong.length > 0 && (
            <div className="tip pink">
              <b>{c("arcade.fish.wrong")}</b>
              {list(g.wrong)}
            </div>
          )}
        </div>
      ),
    });
  };

  const swim = () => {
    const g = game.current;
    const list = rounds[g.r].list;
    g.left = list.length;
    g.done = new Set();
    setSwimming(true);
    setFish([]);
    list.forEach((f, k) => later(() => setFish((all) => [...all, { ...f, k, state: "swim" }]), k * cfg.gap));
  };

  const tap = (f: Swimmer, el: HTMLElement) => {
    const g = game.current;
    if (g.done.has(f.k)) return;
    g.done.add(f.k);
    record(tally.current, topic, f.ok);
    if (f.ok) {
      g.hits += 1;
      setHits(g.hits);
      cheer.right(el);
    } else {
      g.wrong.push(f);
      setWrongCount(g.wrong.length);
      cheer.wrong();
    }
    setFish((all) => all.map((x) => (x.k === f.k ? { ...x, state: f.ok ? "got" : "bad" } : x)));
  };

  const gone = (f: Swimmer) => {
    const g = game.current;
    if (f.ok && !g.done.has(f.k)) {
      g.missed.push(f);
      record(tally.current, topic, false);
    }
    g.done.add(f.k);
    setFish((all) => all.filter((x) => x.k !== f.k));
    g.left -= 1;
    if (g.left > 0) return;
    g.r += 1;
    if (g.r < rounds.length)
      later(() => {
        setSwimming(false);
        setR(g.r);
      }, 300);
    else finish();
  };

  return (
    <>
      <div className="hud" role="status">
        <div>
          🐟 {hits}
          <small>{c("arcade.fish.hits")}</small>
        </div>
        <div>
          ❌ {wrongCount}
          <small>{c("arcade.fish.mistakes")}</small>
        </div>
        <div>
          🎣 {r + 1}/{rounds.length}
          <small>{c("arcade.fish.round")}</small>
        </div>
      </div>
      <Html className="target" html={c("arcade.fish.target", { goal: round.goal })} />
      <div className="pond">
        <i className="wv" />
        {fish.map((f) => (
          <button
            key={`${r}-${f.k}`}
            type="button"
            className={`fish ${f.state === "swim" ? "" : f.state}`}
            style={{ "--f": FISH_COLORS[f.k % 6], "--d": `${cfg.d}s`, top: 26 + (f.k % 4) * 78 } as CSSProperties}
            onClick={(e) => tap(f, e.currentTarget)}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && e.animationName === "swim") gone(f);
            }}
          >
            <span>{f.state === "got" ? `✓ ${f.w}` : f.state === "bad" ? `${f.w} = ${f.lab}` : f.w}</span>
          </button>
        ))}
        {!swimming && (
          <div className="overlay">
            <div className="card">
              <div style={{ fontSize: 44 }}>🎣</div>
              <h2>{c("arcade.fish.roundTitle", { n: r + 1, title: round.title })}</h2>
              <Html as="p" html={c("arcade.fish.how", { how: round.how })} />
              <div className="row" style={{ justifyContent: "center" }}>
                <button type="button" className="btn primary" onClick={swim}>
                  {c("arcade.fish.go")}
                </button>
                <button type="button" className="btn help" onClick={() => onHelp(round.help)}>
                  {c("arcade.fish.reminder")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
