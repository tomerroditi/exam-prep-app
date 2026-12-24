// The six kinds of question of the author's exams, checked in the browser as on her site: a
// second try after a wrong answer, partial points by her rubric, an open answer checked for its
// key points. What a child types is never saved; only the points are kept, on the screen. In a
// teacher's preview each question also shows its key (🔑), as on her teacher's view.
import { useState } from "react";
import { usePreview } from "../../../app/session";
import { STRATEGIES, STRATEGY_COLORS } from "../../../content/tnufa";
import { c } from "../../../content/tnufa/strings";
import { Note } from "../../kit/building/widgets";
import { useSheet } from "../context";
import { Marked } from "./Texts";
import { fillGood, mixedOrder, norm, OPEN_MIN, orderGood, rubricScore, scoreMulti, scoreOpen, tableGood } from "../scoring";
import type { FillItem, Item, McItem, MultiItem, OpenItem, OrderItem, TableItem } from "../types";

/** A question's number and wording; the wording can be marked, like the texts. */
function QHead({ n, q, worth }: { n: string; q: string; worth?: number }) {
  const { id } = useSheet();
  return (
    <div style={{ marginBlock: "6px 10px" }}>
      <span className="b5-qnum">{n}</span>
      <p>
        <strong>
          <Marked text={q} k={`${id}:q:${n}`} />
        </strong> {worth ? <span className="tn-points">{c("item.points", { n: worth })}</span> : null}
      </p>
    </div>
  );
}

function Key({ text }: { text: string }) {
  return usePreview() ? <p className="sub">{text}</p> : null;
}

/** The check button: "check", then "check again" after a first wrong try. */
function CheckButton({ tries, disabled, onClick }: { tries: number; disabled: boolean; onClick: () => void }) {
  return (
    <div style={{ marginBlockStart: 6 }}>
      <button type="button" className="btn primary" disabled={disabled} onClick={onClick}>
        {c(tries === 0 ? "item.check" : "item.checkAgain")}
      </button>
    </div>
  );
}

const sheetKey = (sheet: string, n: string) => `${sheet}:${n}`;

function Mc({ item }: { item: McItem }) {
  const { id, pts, set } = useSheet();
  const [picked, setPicked] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const done = pts[item.n] !== undefined;
  const shown = mixedOrder(item.options.length, sheetKey(id, item.n));
  return (
    <div className="b5-quiz-q">
      <QHead n={item.n} q={item.q} />
      {item.hint && <p className="sub">{c("lashon.hint", { hint: item.hint })}</p>}
      <div className="opts lines" role="radiogroup">
        {shown.map((i) => (
          <button key={i} type="button" role="radio" aria-checked={picked === i} disabled={done} className={`opt ${picked === i ? "picked" : ""} ${done && i === item.correct ? "right" : ""}`} onClick={() => setPicked(i)}>
            {item.options[i]}
          </button>
        ))}
      </div>
      {!done && (
        <CheckButton
          tries={tries}
          disabled={picked === null}
          onClick={() => {
            const t = tries + 1;
            setTries(t);
            if (picked === item.correct) set(item.n, item.worth);
            else if (t >= 2) set(item.n, 0);
          }}
        />
      )}
      {tries > 0 && !done && <p className="sub">{c("item.mcRetry")}</p>}
      {done && <p className="sub">{pts[item.n] > 0 ? c("item.mcRight") : c("item.mcWrong", { a: item.options[item.correct] })}</p>}
      <Key text={c("item.key", { a: item.options[item.correct] })} />
    </div>
  );
}

function Multi({ item }: { item: MultiItem }) {
  const { id, pts, set } = useSheet();
  const [sel, setSel] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const done = pts[item.n] !== undefined;
  const shown = mixedOrder(item.options.length, sheetKey(id, item.n));
  const right = item.correct.map((i) => item.options[i]).join(" • ");
  return (
    <div className="b5-quiz-q">
      <QHead n={item.n} q={item.q} />
      {shown.map((i) => (
        <label key={i} className="tn-check">
          <input type="checkbox" disabled={done} checked={sel.includes(i)} onChange={() => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))} />
          {item.options[i]}
        </label>
      ))}
      {!done && (
        <CheckButton
          tries={tries}
          disabled={sel.length === 0}
          onClick={() => {
            const t = tries + 1;
            setTries(t);
            const points = scoreMulti(item.correct, sel, item.worth, t >= 2);
            if (points !== undefined) set(item.n, points);
          }}
        />
      )}
      {tries > 0 && !done && <p className="sub">{c("item.multiRetry")}</p>}
      {done && <p className="sub">{pts[item.n] === item.worth ? c("item.multiRight") : c("item.multiWrong", { a: right })}</p>}
      <Key text={c("item.key", { a: right })} />
    </div>
  );
}

/** A check with a second try and partial points: `good` of `of` parts right. */
function useTwoTries(item: { n: string; worth: number; rubric: number[] }) {
  const { pts, set } = useSheet();
  const [tries, setTries] = useState(0);
  return {
    tries,
    done: pts[item.n] !== undefined,
    full: pts[item.n] === item.worth,
    check: (good: number, of: number) => {
      const t = tries + 1;
      setTries(t);
      if (good === of) set(item.n, item.worth);
      else if (t >= 2) set(item.n, rubricScore(item.rubric, good / of));
    },
  };
}

function Fill({ item }: { item: FillItem }) {
  const [vals, setVals] = useState(item.answers.map(() => ""));
  const t = useTwoTries(item);
  const right = item.answers.map((a) => a[0]).join(" • ");
  return (
    <div className="b5-quiz-q">
      <QHead n={item.n} q={item.q} />
      <p className="tn-fill">
        {item.before.map((b, i) => (
          <span key={i}>
            {b}
            {i < item.answers.length && (
              <input
                dir="auto"
                aria-label={c("item.fillLabel", { n: i + 1 })}
                value={vals[i]}
                disabled={t.done}
                onChange={(e) => {
                  const v = e.target.value;
                  setVals((vs) => vs.map((x, k) => (k === i ? v : x)));
                }}
              />
            )}
          </span>
        ))}
      </p>
      {!t.done && <CheckButton tries={t.tries} disabled={vals.some((v) => !norm(v))} onClick={() => t.check(fillGood(item, vals), item.answers.length)} />}
      {t.tries > 0 && !t.done && <p className="sub">{c("item.fillRetry")}</p>}
      {t.done && <p className="sub">{t.full ? c("item.fillRight") : c("item.fillWrong", { a: right })}</p>}
      <Key text={c("item.key", { a: item.answers.map((a) => a.join(" / ")).join(" • ") })} />
    </div>
  );
}

function Table({ item }: { item: TableItem }) {
  const { id } = useSheet();
  const [vals, setVals] = useState(item.rows.map(() => ""));
  const t = useTwoTries(item);
  // The list in a mixed order: on the author's site it ran in the order of the rows.
  const list = mixedOrder(item.list.length, sheetKey(id, item.n)).map((i) => item.list[i]);
  return (
    <div className="b5-quiz-q">
      <QHead n={item.n} q={item.q} />
      <table className="b5-table">
        <thead>
          <tr>
            <th>{c("item.tableStage")}</th>
            <th>{c("item.tableWhat")}</th>
          </tr>
        </thead>
        <tbody>
          {item.rows.map((r, i) => (
            <tr key={i}>
              <td>{r}</td>
              <td>
                <select
                  className="text tn-select"
                  aria-label={r}
                  value={vals[i]}
                  disabled={t.done}
                  onChange={(e) => {
                    const v = e.target.value;
                    setVals((vs) => vs.map((x, k) => (k === i ? v : x)));
                  }}
                >
                  <option value="">{c("item.tablePick")}</option>
                  {list.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sub">{c("item.tableList", { list: list.join(" • ") })}</p>
      {!t.done && <CheckButton tries={t.tries} disabled={vals.some((v) => !v)} onClick={() => t.check(tableGood(item, vals), item.rows.length)} />}
      {t.tries > 0 && !t.done && <p className="sub">{c("item.tableRetry")}</p>}
      {t.done && <p className="sub">{t.full ? c("item.tableRight") : c("item.tableWrong", { a: item.answers.join(" • ") })}</p>}
      <Key text={c("item.key", { a: item.answers.join(" • ") })} />
    </div>
  );
}

function Order({ item }: { item: OrderItem }) {
  const [vals, setVals] = useState<number[]>(item.items.map(() => 0));
  const t = useTwoTries(item);
  const right = item.items.map((_, i) => `${i + 1} — ${item.items[item.order.indexOf(i + 1)]}`).join(" • ");
  return (
    <div className="b5-quiz-q">
      <QHead n={item.n} q={item.q} />
      {item.items.map((text, i) => (
        <div key={i} className="tn-order-row">
          <select
            className="text tn-select"
            aria-label={text}
            value={vals[i] || ""}
            disabled={t.done}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVals((vs) => vs.map((x, k) => (k === i ? v : x)));
            }}
          >
            <option value="">—</option>
            {item.items.map((_, k) => (
              <option key={k} value={k + 1}>
                {k + 1}
              </option>
            ))}
          </select>
          {text}
        </div>
      ))}
      {!t.done && <CheckButton tries={t.tries} disabled={vals.some((v) => !v)} onClick={() => t.check(orderGood(item, vals), item.items.length)} />}
      {t.tries > 0 && !t.done && <p className="sub">{c("item.orderRetry")}</p>}
      {t.done && <p className="sub">{t.full ? c("item.orderRight") : c("item.orderWrong", { a: right })}</p>}
      <Key text={c("item.key", { a: item.order.join(", ") })} />
    </div>
  );
}

function Open({ item }: { item: OpenItem }) {
  const { pts, set } = useSheet();
  // What the child writes stays in this component's state: never saved, never sent.
  const [text, setText] = useState("");
  const [res, setRes] = useState<ReturnType<typeof scoreOpen> | null>(null);
  const best = pts[item.n];
  const length = norm(text).length;
  return (
    <div className="b5-quiz-q">
      <QHead n={item.n} q={item.q} worth={item.worth} />
      <textarea className="text" dir="auto" aria-label={c("item.openLabel")} placeholder={c("item.openLabel")} rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      <div style={{ marginBlockStart: 6 }}>
        <button
          type="button"
          className="btn primary"
          disabled={length < OPEN_MIN}
          onClick={() => {
            const r = scoreOpen(item, text);
            setRes(r);
            set(item.n, r.earned);
          }}
        >
          {c(res ? "item.checkAgain" : "item.check")}
        </button>
      </div>
      {length > 0 && length < OPEN_MIN && <p className="sub">{c("item.openShort")}</p>}
      {res && (
        <>
          <Note title={c("item.openScore", { earned: res.earned, worth: item.worth })}>
            {c(res.missing > 0 ? "item.openFoundMissing" : "item.openFound", { found: res.found, total: item.points.length, missing: res.missing })}
            <br />
            {c("item.openAgain")}
          </Note>
          <Note title={c("item.modelTitle")}>{item.model}</Note>
        </>
      )}
      {usePreview() && (
        <p className="sub">
          {c("item.keyPoints", { a: item.points.map((p) => p.label).join(" • ") })}
          <br />
          {c("item.keyWords", { a: item.points.map((p) => p.any.join(" / ")).join(" | ") })}
          <br />
          {c("item.keyScore", { best: best ?? 0, worth: item.worth, rubric: item.rubric.join(" / ") })}
        </p>
      )}
    </div>
  );
}

/** The strategy a question practises, in its marker's colour. */
function StrategyBadge({ strategy }: { strategy?: string }) {
  const s = STRATEGIES.find((x) => x.key === strategy) ?? STRATEGIES[0];
  const color = STRATEGY_COLORS[s.key];
  return (
    <p className="tn-badge" style={{ ["--soft" as string]: color.soft, ["--strong" as string]: color.strong }}>
      {c("strategies.badge")}
      <strong>{s.name}</strong> — {s.tip}
    </p>
  );
}

export function StrategyStrip() {
  return (
    <div style={{ marginBlock: "4px 18px" }}>
      <p style={{ fontWeight: 700, fontSize: 18, marginBlock: "0 12px" }}>{c("strategies.title")}</p>
      {STRATEGIES.map((s) => {
        const color = STRATEGY_COLORS[s.key];
        return (
          <div key={s.key} className="tn-strategy" style={{ ["--soft" as string]: color.soft, ["--strong" as string]: color.strong }}>
            <b>{c("strategies.item", { name: s.name })}</b>
            {s.tip}
          </div>
        );
      })}
    </div>
  );
}

function Body({ item }: { item: Item }) {
  switch (item.kind) {
    case "mc":
      return <Mc item={item} />;
    case "multi":
      return <Multi item={item} />;
    case "fill":
      return <Fill item={item} />;
    case "table":
      return <Table item={item} />;
    case "order":
      return <Order item={item} />;
    case "open":
      return <Open item={item} />;
  }
}

/** A question with its strategy above it. */
export function ItemView({ item, strategy }: { item: Item; strategy?: string }) {
  return (
    <div>
      <StrategyBadge strategy={strategy} />
      <Body item={item} />
    </div>
  );
}
