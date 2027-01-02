// Floor 3's text, "מהחרמון ועד אילת", and the sheet of questions on it. There are two sheets on
// the same text; the child picks the one the teacher told them, and nothing says or saves which.
import { useRef, useState } from "react";
import { usePreview } from "../../../app/session";
import { Html } from "../../../components/ui";
import { TRAIL_MEDIA, TRAIL_SHEETS, TRAIL_TEXT, type TrailVersion } from "../../../content/building5/trail";
import { c } from "../../../content/building5/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import { Lyrics, Note, PrintLink, SideTexts } from "../../kit/building/widgets";
import type { ActivityProps } from "../../kit/types";
import { record } from "../../kit/util";
import { answerOf, isChoice, scoreItem, worthOf, type SheetItem } from "../sheet";

/** Lines that carry their number: every fifth as printed, and where a question's lines start. */
const numbered = (n: number) => n % 5 === 0 || n === 19 || n === 26;

// Each paragraph with the number of its first line: the numbers run through the whole text.
let line = 1;
const number = (paragraphs: string[][]) =>
  paragraphs.map((lines) => {
    const first = line;
    line += lines.length;
    return { first, lines };
  });
const PARTS = TRAIL_TEXT.parts.map((p) => ({ ...p, paragraphs: number(p.paragraphs), after: number(p.after ?? []) }));

function Paragraph({ first, lines }: { first: number; lines: string[] }) {
  return (
    <p className="trail-p">
      {lines.map((text, i) => (
        <span key={i} className="trail-line">
          {numbered(first + i) && <span className="trail-n">{first + i}</span>}
          {text}{" "}
        </span>
      ))}
    </p>
  );
}

/** The text with its picture, route and "did you know?" frames. Line numbers are as in the printed page. `beside` the questions it starts straight with the words. */
export function TrailText({ beside }: { beside?: boolean }) {
  return (
    <article className="trail">
      {!beside && (
        <>
          <h3 className="trail-title">{TRAIL_TEXT.title}</h3>
          <p className="trail-sub">{TRAIL_TEXT.subtitle}</p>
          <img className="trail-picture" src={TRAIL_MEDIA.picture} width={1200} height={480} alt={c("trail.pictureAlt")} />
        </>
      )}
      {PARTS.map((part, i) => (
        <section key={i}>
          {part.title && <h4>{part.title}</h4>}
          {part.paragraphs.map((p) => (
            <Paragraph key={p.first} {...p} />
          ))}
          {part.route && (
            <ol className="trail-route" aria-label={c("trail.routeLabel")}>
              {part.route.map((place) => (
                <li key={place}>{place}</li>
              ))}
            </ol>
          )}
          {part.after.map((p) => (
            <Paragraph key={p.first} {...p} />
          ))}
        </section>
      ))}
      <h4 className="trail-know">{c("trail.didYouKnow")}</h4>
      {TRAIL_TEXT.didYouKnow.map((d) => (
        <div key={d.title} className={`trail-frame ${d.stones ? "stones" : ""}`}>
          <div>
            <b>{d.title}</b>
            <p>{d.body}</p>
          </div>
          {d.stones && <img src={TRAIL_MEDIA.stones} width={530} height={375} alt={c("trail.stonesAlt")} />}
        </div>
      ))}
      <p className="sub">{TRAIL_TEXT.source}</p>
      <p className="sub">{c("video.credit")}</p>
    </article>
  );
}

const TRIES = 2;

/** One question of the sheet: two tries, then it closes and shows the rubric's answer. */
function Question({ n, item, onDone }: { n: number; item: SheetItem; onDone: (points: number) => void }) {
  const cheer = usePlayFx();
  const [values, setValues] = useState<string[]>(() => item.parts.map(() => ""));
  // What was written at the last check: a mark shows only while the part is still that answer.
  const [checked, setChecked] = useState<string[] | null>(null);
  const [tries, setTries] = useState(0);
  const [locked, setLocked] = useState(false);
  const points = checked ? scoreItem(item, checked) : [];
  const sum = points.reduce((a, b) => a + b, 0);
  const id = `trail-q${n}`;
  const set = (i: number, v: string) => setValues((old) => old.map((x, k) => (k === i ? v : x)));

  const close = (earned: number) => {
    setLocked(true);
    onDone(earned);
  };
  const check = (el: Element) => {
    const earned = scoreItem(item, values).reduce((a, b) => a + b, 0);
    const full = earned === worthOf(item);
    setChecked(values);
    setTries(tries + 1);
    if (full) cheer.right(el);
    else cheer.wrong();
    if (full || tries + 1 >= TRIES) close(earned);
  };

  const mark = (i: number) => {
    if (!checked || checked[i] !== values[i]) return null;
    const part = item.parts[i];
    const full = points[i] === part.worth;
    const key = full ? "right" : points[i] > 0 ? "partial" : "wrong";
    return (
      <p className={`trail-mark ${key}`}>
        {c(`trail.mark.${key}`)}
        {/* A closed question shows the answer; a right open answer still gets the sample to compare with. */}
        {locked && (!full || !isChoice(part)) && ` ${c(isChoice(part) || item.layout === "table" ? "trail.answer" : "trail.sample", { a: answerOf(part) })}`}
      </p>
    );
  };
  const buttons = (i: number) => {
    const part = item.parts[i];
    if (!isChoice(part)) return null;
    return (
      <div className={`opts ${item.layout === "options" ? "one" : ""}`} role="radiogroup" aria-labelledby={item.layout === "options" ? id : `${id}-${i}`}>
        {part.options.map((o, k) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={values[i] === String(k)}
            disabled={locked}
            className={`opt ${locked && k === part.correct ? "right" : values[i] === String(k) ? (locked ? "wrong" : "picked") : ""}`}
            onClick={() => set(i, String(k))}
          >
            {o}
          </button>
        ))}
      </div>
    );
  };

  return (
    <section className="b5-q trail-q" aria-labelledby={id}>
      <div className="trail-ask" id={id}>
        <span className="b5-qnum">{n}</span>
        <div>
          {item.q && <Html html={item.q} />}
          {item.quote && <blockquote className="b5-quote">{item.quote}</blockquote>}
          {item.ask && <Html html={item.ask} />}
        </div>
      </div>
      {item.layout === "options" && (
        <>
          {buttons(0)}
          {mark(0)}
        </>
      )}
      {item.layout === "trueFalse" &&
        item.parts.map((p, i) => (
          <div key={i} className="trail-part">
            <p id={`${id}-${i}`}>{p.label}</p>
            {buttons(i)}
            {mark(i)}
          </div>
        ))}
      {item.layout === "order" &&
        item.parts.map((p, i) => (
          <div key={i} className="trail-part">
            <label className="tn-order-row">
              <select className="text tn-select" disabled={locked} value={values[i]} onChange={(e) => set(i, e.target.value)}>
                <option value="">—</option>
                {isChoice(p) &&
                  p.options.map((o, k) => (
                    <option key={o} value={k}>
                      {o}
                    </option>
                  ))}
              </select>
              {p.label}
            </label>
            {mark(i)}
          </div>
        ))}
      {item.layout === "table" && (
        <table className="b5-table">
          <thead>
            <tr>
              <th>{item.head?.[0]}</th>
              <th>{item.head?.[1]}</th>
            </tr>
          </thead>
          <tbody>
            {item.parts.map((p, i) => {
              const second = item.given?.[i] === "second";
              const typed = (
                <td>
                  <input className="text" dir="auto" aria-label={c("trail.cell", { col: item.head?.[second ? 0 : 1], row: p.label })} disabled={locked} value={values[i]} onChange={(e) => set(i, e.target.value)} />
                  {mark(i)}
                </td>
              );
              return (
                <tr key={i}>
                  {second && typed}
                  <td>{p.label}</td>
                  {!second && typed}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {item.layout === "open" &&
        item.parts.map((p, i) => (
          <div key={i} className="trail-part">
            <label className="field">
              <span className={p.label ? "" : "sr-only"}>{p.label ?? c("check.yourAnswer")}</span>
              <textarea className="text" dir="auto" rows={2} placeholder={c("check.yourAnswer")} disabled={locked} value={values[i]} onChange={(e) => set(i, e.target.value)} />
            </label>
            {mark(i)}
          </div>
        ))}
      {locked ? (
        <p className="trail-points" role="status">
          {c("trail.points", { n: sum, worth: worthOf(item) })}
        </p>
      ) : (
        <>
          {tries > 0 && (
            <p className="sub" role="status">
              {c("trail.retry")}
            </p>
          )}
          <div className="footer">
            <button type="button" className="btn primary" disabled={values.some((v) => !v.trim())} onClick={(e) => check(e.currentTarget)}>
              {c(tries > 0 ? "check.checkAgain" : "check.written.check")}
            </button>
            {tries > 0 && (
              <button type="button" className="btn" onClick={() => close(sum)}>
                {c("check.written.show")}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function Sheet({ version, onBack, onFinish }: { version: TrailVersion; onBack: () => void; onFinish: ActivityProps["onFinish"] }) {
  const { items, pdf } = TRAIL_SHEETS[version];
  const [points, setPoints] = useState<Record<number, number>>({});
  const topics = useRef<Record<string, TopicTally>>({});
  const closed = Object.keys(points).length;
  const score = Object.values(points).reduce((a, b) => a + b, 0);
  return (
    <div className="card b5-quiz">
      <p>{c("trail.sheetIntro")}</p>
      <div className="footer">
        <PrintLink href={pdf}>{c("trail.printThis")}</PrintLink>
        {closed === 0 && (
          <button type="button" className="btn" onClick={onBack}>
            {c("trail.otherSheet")}
          </button>
        )}
      </div>
      <SideTexts
        texts={[
          { label: c("trail.showText"), content: <TrailText beside /> },
          { label: c("trail.showSong"), content: <Lyrics beside /> },
        ]}
      />
      {items.map((item, i) => (
        <Question
          key={i}
          n={i + 1}
          item={item}
          onDone={(earned) => {
            record(topics.current, item.topic, earned === worthOf(item));
            setPoints((old) => ({ ...old, [i]: earned }));
          }}
        />
      ))}
      {closed < items.length ? (
        <p className="sub" role="status">
          {c("trail.left", { count: items.length - closed })}
        </p>
      ) : (
        <>
          <Note title={c("pass.score", { n: score })}>{c("trail.scoreNote")}</Note>
          {/* Saved as points of 100: a count of questions would tell which sheet it was. */}
          <div className="footer">
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: score, total: 100, score, topics: topics.current })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Trail({ onFinish }: ActivityProps) {
  const preview = usePreview();
  const [version, setVersion] = useState<TrailVersion | null>(null);
  if (version) return <Sheet version={version} onBack={() => setVersion(null)} onFinish={onFinish} />;
  return (
    <div className="card">
      <p>{c("trail.pick")}</p>
      <div className="trail-pick">
        {(["full", "adapted"] as const).map((v) => (
          <button key={v} type="button" className="btn primary" onClick={() => setVersion(v)}>
            {c(`trail.${v}`)}
            {preview && <small>{c(`trail.${v}Teacher`)}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}
