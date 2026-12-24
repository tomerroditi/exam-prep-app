import { useLayoutEffect, useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { balloonRound, frogRound, holeText, matchBoards, whyText, type IdiomQuestion } from "../../../content/idioms";
import { c, cList } from "../../../content/idioms/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, shuffle, useTimers } from "../../kit/util";

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function Progress({ n, results, i }: { n: number; results: boolean[]; i: number }) {
  return (
    <div className="progress">
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
      ))}
    </div>
  );
}

/** The feedback under a step: praise or the reason, why the answer is right, and the next button. */
function Feedback({ ok, title, why, next, onNext }: { ok: boolean; title: string; why: string; next: string; onNext: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);
  return (
    <div ref={ref} className={`feedback ${ok ? "ok" : "no"}`} aria-live="polite">
      <b>{title}</b>
      <Html html={why} />
      <div className="row" style={{ marginBlockStart: 8 }}>
        <span />
        <button type="button" className="btn primary" onClick={onNext}>
          {next}
        </button>
      </div>
    </div>
  );
}

/** What the child chose and what was right, under a wrong answer (the author's two lines), then why. */
function wrongWhy(q: IdiomQuestion, chosen: number | null, answerKey: string) {
  const chose = chosen == null ? "" : c("games.chose", { w: q.opts[chosen] });
  return chose + c(answerKey, { w: q.a }) + whyText(q);
}

/**
 * The jumping frog (the author's `frogGame`): a meaning, and three lily pads, each with an expression.
 * The child taps the pad with the expression that means it; the frog jumps there, and a wrong pad sinks.
 */
export function Frog({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const later = useTimers();
  const [list] = useState(() => frogRound(level));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [jump, setJump] = useState<string | undefined>();
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const frog = useRef<HTMLDivElement>(null);
  const q = list[i];
  const ok = chosen !== null && q.opts[chosen] === q.a;

  const choose = (n: number, el: HTMLElement) => {
    if (chosen !== null) return;
    const right = q.opts[n] === q.a;
    const f = frog.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (f) setJump(`translate(${r.left + r.width / 2 - (f.left + f.width / 2)}px,${r.top - f.height * 0.55 - f.top}px)`);
    record(tally.current, "idi", right);
    setChosen(n);
    setResults((x) => [...x, right]);
    setPraise(pick(cList("picks.praise")));
    later(
      () => {
        setShown(true);
        if (right) cheer.right(el);
        else cheer.wrong();
      },
      reduced() ? 100 : 650,
    );
  };
  const next = () => {
    if (i + 1 < list.length) {
      setI(i + 1);
      setChosen(null);
      setShown(false);
      setJump(undefined);
      return;
    }
    const good = results.filter(Boolean).length;
    onFinish({ correct: good, total: list.length, topics: tally.current, extra: <Html className="tip green rt-review" html={c("frog.review", { good, total: list.length })} /> });
  };

  return (
    <>
      <Progress n={list.length} results={results} i={i} />
      <div className="card">
        <div className="row">
          <div className="sub">{c("frog.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("idi")}>
            {c("q.help")}
          </button>
        </div>
        <Html className="sy-ask" html={c("frog.prompt")} />
        <div className="sentence id-meaning">
          <b>{q.m}</b>
        </div>
        <div className="sy-pond">
          <div className="sy-pads">
            {q.opts.map((o, n) => (
              <button
                key={`${i}-${n}`}
                type="button"
                className={`sy-pad${shown && (n === chosen ? !ok : false) ? " sink" : ""}${shown && o === q.a ? " yes" : ""}`}
                disabled={chosen !== null}
                onClick={(e) => choose(n, e.currentTarget)}
              >
                <span>{o}</span>
              </button>
            ))}
          </div>
          <div key={i} ref={frog} className={`sy-frog${shown && !ok ? " splash" : ""}`} style={{ transform: jump }} aria-hidden="true">
            🐸
          </div>
        </div>
        {shown && <Feedback ok={ok} title={ok ? praise : c("frog.splash")} why={ok ? whyText(q) : wrongWhy(q, chosen, "games.answer")} next={c(i + 1 < list.length ? "frog.next" : "picks.toSummary")} onNext={next} />}
      </div>
    </>
  );
}

const THREAD = ["#ef4b5f", "#3b82c4", "#22a35a", "#f59e0b", "#8b5cf6"];

/**
 * The matching threads (the author's `matchGame`): five expressions with their meanings, then four
 * proverbs with their lessons. The child taps a phrase on the first side, then its meaning on the
 * other, and a coloured thread joins them. A pair joined on the first try scores.
 */
export function Match({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const later = useTimers();
  const [boards] = useState(() => matchBoards(level).map(([k, pairs]) => ({ k, pairs, other: shuffle(pairs.map((p, i) => ({ w: p[1], i }))) })));
  const [r, setR] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [missed, setMissed] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [good, setGood] = useState(0);
  const [praise, setPraise] = useState("");
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; c: string }[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const board = useRef<HTMLDivElement>(null);
  const { k, pairs, other } = boards[r];
  const topic = k === "i" ? "idi" : "prv";
  const total = boards.reduce((n, b) => n + b.pairs.length, 0);

  const tapOther = (li: number, el: HTMLElement) => {
    if (sel === null) return setNote(c("match.firstSide"));
    if (done.includes(li)) return;
    if (li !== sel) {
      if (!missed.includes(sel)) setMissed((m) => [...m, sel]);
      setShake(li);
      setNote(c("match.wrong"));
      cheer.wrong();
      later(() => setShake(null), 450);
      return;
    }
    const first = !missed.includes(sel);
    record(tally.current, topic, first);
    if (first) setGood((g) => g + 1);
    const a = board.current?.querySelector(`[data-r="${sel}"]`)?.getBoundingClientRect();
    const o = board.current?.getBoundingClientRect();
    const y = el.getBoundingClientRect();
    if (a && o) setLines((ls) => [...ls, { x1: a.left - o.left, y1: a.top - o.top + a.height / 2, x2: y.right - o.left, y2: y.top - o.top + y.height / 2, c: THREAD[done.length % THREAD.length] }]);
    const now = [...done, sel];
    setDone(now);
    setSel(null);
    setNote("");
    if (now.length === pairs.length) {
      setPraise(pick(cList("picks.praise")));
      cheer.right(el);
    }
  };
  const next = () => {
    if (r + 1 < boards.length) {
      setR(r + 1);
      setDone([]);
      setMissed([]);
      setLines([]);
      setSel(null);
      return;
    }
    onFinish({ correct: good, total, topics: tally.current, extra: <Html className="tip green rt-review" html={c("match.review", { good, total })} /> });
  };
  const colourOf = (i: number) => THREAD[done.indexOf(i) % THREAD.length];

  return (
    <>
      <Progress n={boards.length} results={Array(r).fill(true)} i={r} />
      <div className="card">
        <div className="row">
          <div className="sub">{c("match.counter", { i: r + 1, n: boards.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp(topic)}>
            {c("q.help")}
          </button>
        </div>
        <Html className="sy-ask" html={c(k === "i" ? "match.promptIdi" : "match.promptPrv")} />
        <div className="sy-note" aria-live="polite">
          {note}
        </div>
        <div ref={board} className="sy-board" key={r}>
          <svg className="sy-lines" aria-hidden="true">
            {lines.map((l, n) => (
              <line key={n} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.c} strokeWidth={5} strokeLinecap="round" />
            ))}
          </svg>
          <div className="sy-col">
            {pairs.map((p, i) => (
              <button
                key={i}
                type="button"
                data-r={i}
                className={`sy-w${sel === i ? " sel" : ""}${done.includes(i) ? " got" : ""}`}
                style={done.includes(i) ? { borderColor: colourOf(i), color: colourOf(i) } : undefined}
                aria-pressed={sel === i}
                onClick={() => {
                  if (done.includes(i)) return;
                  setSel(i);
                  setNote("");
                }}
              >
                {p[0]}
              </button>
            ))}
          </div>
          <div className="sy-col">
            {other.map((x) => (
              <button
                key={x.i}
                type="button"
                className={`sy-w${done.includes(x.i) ? " got" : ""}${shake === x.i ? " shake" : ""}`}
                style={done.includes(x.i) ? { borderColor: colourOf(x.i), color: colourOf(x.i) } : undefined}
                onClick={(e) => tapOther(x.i, e.currentTarget)}
              >
                {x.w}
              </button>
            ))}
          </div>
        </div>
        {done.length === pairs.length && <Feedback ok title={c("match.allDone", { praise })} why="" next={c(r + 1 < boards.length ? "match.next" : "picks.toSummary")} onNext={next} />}
      </div>
    </>
  );
}

const BALLOON = ["#ef4b5f", "#3b82c4", "#22a35a", "#f59e0b"];
/** Seconds the first balloon takes to fly off (the author's `T`). */
const FLIGHT = 9;

/**
 * Pop the balloon (the author's `balloonGame`): an expression with a word missing, and four balloons
 * floating up, each with a word. The child pops the missing word before they all fly away. With
 * reduced motion the balloons stand still and wait.
 */
export function Balloon({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const later = useTimers();
  const [still] = useState(reduced);
  const [list] = useState(() => balloonRound(level));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [chosen, setChosen] = useState<number | null | undefined>(undefined);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const step = useRef(0);
  const q = list[i];
  const over = chosen !== undefined;
  const ok = chosen != null && q.opts[chosen] === q.a;

  const end = (n: number | null, el?: HTMLElement) => {
    if (step.current !== i || over) return;
    step.current = -1;
    const right = n != null && q.opts[n] === q.a;
    record(tally.current, "idi", right);
    if (right) cheer.right(el ?? null);
    else cheer.wrong();
    setChosen(n);
    setResults((x) => [...x, right]);
    setPraise(pick(cList("picks.praise")));
  };
  useLayoutEffect(() => {
    step.current = i;
    if (!still) later(() => end(null), (FLIGHT + 2.2) * 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  const next = () => {
    if (i + 1 < list.length) {
      setI(i + 1);
      setChosen(undefined);
      return;
    }
    const good = results.filter(Boolean).length;
    onFinish({ correct: good, total: list.length, topics: tally.current, extra: <Html className="tip green rt-review" html={c("balloon.review", { good, total: list.length })} /> });
  };

  return (
    <>
      <Progress n={list.length} results={results} i={i} />
      <div className="card">
        <div className="row">
          <div className="sub">{c("balloon.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("idi")}>
            {c("q.help")}
          </button>
        </div>
        <Html className="sy-ask" html={c("balloon.prompt")} />
        <Html className="bigword id-hole" html={holeText(q)} />
        <div className="sub id-meaning-sub">{c("balloon.meaning", { m: q.m })}</div>
        <div className={`sy-sky${still ? " still" : ""}`} key={i}>
          {q.opts.map((o, n) => (
            <button
              key={n}
              type="button"
              className={`sy-bal${over && n === chosen ? (ok ? " pop" : " nope") : ""}${over && o === q.a ? " right" : ""}`}
              style={{ ["--c" as string]: BALLOON[n], insetInlineStart: `${4 + n * 24}%`, animationDuration: `${FLIGHT + n * 0.6}s`, animationDelay: `${n * 0.25}s`, animationPlayState: over ? "paused" : undefined }}
              disabled={over}
              onClick={(e) => end(n, e.currentTarget)}
            >
              <span>{o}</span>
            </button>
          ))}
        </div>
        {over && (
          <Feedback
            ok={ok}
            title={ok ? c("balloon.pop", { praise }) : chosen == null ? c("balloon.flew") : c("balloon.wrongOne")}
            why={ok ? whyText(q) : wrongWhy(q, chosen ?? null, "balloon.answer")}
            next={c(i + 1 < list.length ? "balloon.next" : "picks.toSummary")}
            onNext={next}
          />
        )}
      </div>
    </>
  );
}
