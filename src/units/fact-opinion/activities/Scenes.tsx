import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Html } from "../../../components/ui";
import { asmRound, chatRound, faceOf, newsRound, shopRound, type SceneStep } from "../../../content/fact-opinion";
import { c, cList } from "../../../content/fact-opinion/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, useTimers } from "../../kit/util";

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What a scene draws for the step in play. `choose` takes the option's index; `mark` is the badge a button shows once answered. */
interface SceneView<S extends SceneStep> {
  q: S;
  i: number;
  answered: boolean;
  /** The step was answered right. */
  ok: boolean;
  chosen: number | null;
  /** The index of the right option. */
  right: number;
  choose: (n: number, el: HTMLElement) => void;
  /** The badge and the score bubble for option `n`, once answered. */
  mark: (n: number) => ReactNode;
  /** The class an answered option gets: the wrong choice and the right answer are outlined. */
  state: (n: number) => string;
}

/**
 * The author's `sceneGame`: one question at a time inside a scene of its own (a newspaper, a phone,
 * a shelf, a class assembly), with points, a streak and a "did you know" under the explanation.
 * A right answer is 10 points, 15 from the third in a row. Strings: `scene.*` and `<id>.*`.
 */
function SceneRound<S extends SceneStep>({
  id,
  list,
  draw,
  ask,
  hud,
  onAnswer,
  wait = 700,
  onFinish,
  onHelp,
}: ActivityProps & {
  /** The game's strings: `<id>.unit`, `.next`, `.miss`, `.review`. */
  id: string;
  list: S[];
  draw: (v: SceneView<S>) => ReactNode;
  ask: (q: S) => ReactNode;
  hud?: ReactNode;
  /** The scene's own reaction to an answer (a sentence printed, a pack in the cart). */
  onAnswer?: (q: S, n: number, ok: boolean) => void;
  wait?: number;
}) {
  const cheer = usePlayFx();
  const later = useTimers();
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [pts, setPts] = useState(0);
  const [run, setRun] = useState(0);
  const [best, setBest] = useState(0);
  const [add, setAdd] = useState(0);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const feedback = useRef<HTMLDivElement>(null);
  const q = list[i];
  const right = q.opts.indexOf(q.ans);
  const answered = chosen !== null;
  const ok = answered && chosen === right;

  useLayoutEffect(() => {
    if (shown) feedback.current?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
  }, [shown]);

  const choose = (n: number, el: HTMLElement) => {
    if (answered) return;
    const good = n === right;
    const streak = good ? run + 1 : 0;
    const plus = good ? 10 + (streak >= 3 ? 5 : 0) : 0;
    record(tally.current, q.topic, good);
    if (good) cheer.right(el);
    else cheer.wrong();
    setChosen(n);
    setResults((r) => [...r, good]);
    setRun(streak);
    setBest((b) => Math.max(b, streak));
    setPts((p) => p + plus);
    setAdd(plus);
    setPraise(pick(cList("scene.praise")) + (streak >= 3 ? c("scene.streakPraise", { run: streak }) : ""));
    onAnswer?.(q, n, good);
    later(() => setShown(true), reduced() ? 100 : wait);
  };
  const next = () => {
    if (i + 1 < list.length) {
      setI(i + 1);
      setChosen(null);
      setShown(false);
      return;
    }
    const good = results.filter(Boolean).length;
    const n = list.length;
    const stars = good >= n * 0.9 ? 3 : good >= n * 0.7 ? 2 : good >= n * 0.4 ? 1 : 0;
    onFinish({
      correct: good,
      total: n,
      topics: tally.current,
      extra: (
        <div className="tip green rt-review">
          <div className="fo-stars" aria-label={c("scene.stars", { n: stars })}>
            {"⭐".repeat(stars) + "☆".repeat(3 - stars)}
          </div>
          <Html html={c(`${id}.review`, { good, total: n })} />
          <Html html={c("scene.summary", { pts, best })} />
        </div>
      ),
    });
  };

  const mark = (n: number) => {
    if (!answered) return null;
    if (n === chosen && ok)
      return (
        <i className="fo-plus" aria-hidden="true">
          +{add}
          {run >= 3 ? " 🔥" : ""}
        </i>
      );
    if (ok) return null;
    if (n === chosen) return <i className="fo-mk no">{c("scene.wrongMark")}</i>;
    if (n === right) return <i className="fo-mk ok">{c("scene.rightMark")}</i>;
    return null;
  };
  const state = (n: number) => (!answered || ok ? "" : n === chosen ? " fo-wrong" : n === right ? " fo-right" : "");

  return (
    <>
      <div className="progress">
        {list.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
        ))}
      </div>
      <div className="hud">
        <div>
          ⭐ {pts}
          <small>{c("scene.points")}</small>
        </div>
        <div>
          🔥 {run}
          <small>{c("scene.streak")}</small>
        </div>
        {hud}
      </div>
      <div className="card fo-scene">
        <div className="row">
          <div className="sub">{c("scene.counter", { unit: c(`${id}.unit`), i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp(q.topic)}>
            {c("q.help")}
          </button>
        </div>
        <div className="fo-ask">{ask(q)}</div>
        <div key={i}>{draw({ q, i, answered, ok, chosen, right, choose, mark, state })}</div>
        {shown && (
          <div ref={feedback} className={`feedback ${ok ? "ok" : "no"}`} aria-live="polite">
            <b>{ok ? praise : c(`${id}.miss`)}</b>
            {!ok && chosen !== null && (
              <>
                <div>
                  {c("scene.chose")} <b className="fx er">{q.opts[chosen]}</b>
                </div>
                <div>
                  {c("scene.answer")} <b className="fx">{q.ans}</b>
                </div>
              </>
            )}
            <Html html={q.after} />
            {q.fun && <div className="fo-fun">💡 {q.fun}</div>}
            <div className="row" style={{ marginBlockStart: 8 }}>
              <span />
              <button type="button" className="btn primary" onClick={next}>
                {i + 1 < list.length ? c(`${id}.next`) : c("scene.finish")}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/**
 * The newspaper editors (the author's `newsGame`): two articles of the neighbourhood paper, sentence
 * by sentence. A fact is printed on the news page, an opinion in the opinion column; the paper fills up below.
 */
export function News(props: ActivityProps) {
  const [list] = useState(() => newsRound(props.level));
  const [pages, setPages] = useState<[string[], string[]]>([[], []]);
  return (
    <SceneRound
      id="news"
      list={list}
      ask={() => <Html html={c("news.ask")} />}
      onAnswer={(q, n, ok) => {
        if (ok) setPages((p) => (n ? [p[0], [...p[1], q.s]] : [[...p[0], q.s], p[1]]));
      }}
      draw={({ q, answered, choose, mark, state }) => (
        <>
          <div className="fo-paper">
            <div className="fo-ph">{c("news.paper")}</div>
            <div className="fo-pt">{q.h}</div>
            <div className={`fo-pline${answered ? " fly" : ""}`}>{q.s}</div>
          </div>
          <div className="fo-pages">
            {q.opts.map((_, n) => (
              <button key={n} type="button" className={`fo-page ${n ? "pd" : "pf"}${state(n)}`} disabled={answered} onClick={(e) => choose(n, e.currentTarget)}>
                <b>{c(n ? "news.opinionPage" : "news.newsPage")}</b>
                <small>{c(n ? "news.opinionSub" : "news.newsSub")}</small>
                <span className="fo-pcount">{c("news.count", { n: pages[n].length })}</span>
                {mark(n)}
              </button>
            ))}
          </div>
          <div className="fo-mini">
            <div className="fo-mh">{c("news.yours")}</div>
            <div className="fo-mcols">
              {pages.map((pg, n) => (
                <div key={n}>
                  <b>{c(n ? "news.opinions" : "news.news")}</b>
                  {pg.length ? (
                    pg.slice(-3).map((t, k) => <p key={k}>{t}</p>)
                  ) : (
                    <p className="em">{c("news.empty")}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {...props}
    />
  );
}

/**
 * The class group (the author's `chatGame`): a chat of the class, and a question about it: who wrote a
 * fact, an opinion, a generalization or a reasoned opinion. The child taps the message; the teacher answers in the chat.
 */
export function Chat(props: ActivityProps) {
  const [list] = useState(() => chatRound(props.level));
  return (
    <SceneRound
      id="chat"
      list={list}
      ask={(q) => (
        <>
          {c("chat.ask")}
          <div className="fo-cq">{q.c.q}</div>
        </>
      )}
      draw={({ q, answered, ok, right, choose, mark, state }) => (
        <div className="fo-phone">
          <div className="fo-chead">👥 {q.c.t}</div>
          <div className="fo-cbody">
            {q.c.m.map((m, n) => (
              <button key={n} type="button" className={`fo-msg${n % 2 ? " me" : ""}${state(n)}`} disabled={answered} onClick={(e) => choose(n, e.currentTarget)}>
                <span className="fo-cav" aria-hidden="true">
                  {faceOf(m.n)}
                </span>
                <span className="fo-ctx">
                  <b>{m.n}</b>
                  {m.s}
                </span>
                {mark(n)}
                {answered && n === right && <i className="fo-react">{ok ? "👍❤️" : "👀"}</i>}
              </button>
            ))}
            {answered && (
              <div className="fo-msg tch">
                <span className="fo-cav" aria-hidden="true">
                  👩‍🏫
                </span>
                <span className="fo-ctx">
                  <b>{c("chat.teacher")}</b>
                  {c(ok ? "chat.teacherOk" : "chat.teacherNo")}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
      {...props}
    />
  );
}

/**
 * At the supermarket (the author's `shopGame`): a pack with three lines on it. The child finds the
 * fact, or the advert (an opinion of whoever sells it); a right answer puts the pack in the cart.
 */
export function Shop(props: ActivityProps) {
  const [list] = useState(() => shopRound(props.level));
  const [cart, setCart] = useState<string[]>([]);
  return (
    <SceneRound
      id="shop"
      list={list}
      hud={
        <div>
          🛒 {cart.join("") || c("shop.empty")}
          <small>{c("shop.cart")}</small>
        </div>
      }
      ask={(q) => <Html html={c(q.x.k === "f" ? "shop.askFact" : "shop.askOpinion")} />}
      onAnswer={(q, _n, ok) => {
        if (ok) setCart((x) => [...x, q.x.e]);
      }}
      draw={({ q, answered, ok, choose, mark, state }) => (
        <div className="fo-shelf">
          <div className={`fo-pack${answered && ok ? " tocart" : ""}`}>
            <div className="fo-pemo" aria-hidden="true">
              {q.x.e}
            </div>
            <div className="fo-pname">{q.x.n}</div>
            {q.opts.map((w, n) => (
              <button key={n} type="button" className={`fo-claim c${n}${state(n)}`} disabled={answered} onClick={(e) => choose(n, e.currentTarget)}>
                {w}
                {mark(n)}
              </button>
            ))}
          </div>
        </div>
      )}
      {...props}
    />
  );
}

/**
 * The class assembly (the author's `asmGame`): a question on the board, and three children give their
 * opinion. The child picks the one whose reason is a fact that belongs to the question.
 */
export function Asm(props: ActivityProps) {
  const [list] = useState(() => asmRound(props.level));
  return (
    <SceneRound
      id="asm"
      list={list}
      ask={() => <Html html={c("asm.ask")} />}
      draw={({ q, answered, ok, right, choose, mark, state }) => (
        <>
          <div className="fo-board">🧑‍🏫 {q.x.q}</div>
          <div className="fo-kids">
            {q.ms.map((m, n) => (
              <button
                key={n}
                type="button"
                className={`fo-kid${answered && n !== right ? " dim" : ""}${state(n)}`}
                disabled={answered}
                onClick={(e) => choose(n, e.currentTarget)}
              >
                <span className="fo-kav" aria-hidden="true">
                  {faceOf(m.n)}
                </span>
                <span className="fo-kb">
                  <b>{m.n}</b>
                  {m.s}
                </span>
                {mark(n)}
                {answered && n === right && <i className="fo-vote">{c(ok ? "asm.voted" : "asm.best")}</i>}
              </button>
            ))}
          </div>
        </>
      )}
      {...props}
    />
  );
}
