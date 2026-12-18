import { useState } from "react";
import { TIMELINE, TIMELINE_SHOWN } from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { Note } from "../../kit/building/widgets";

/**
 * Floor 2: put Yoram Taharlev's life in order, as on the author's site. The events come from
 * Lior Shaham's worksheet and carry her credit. The child taps the five events from earliest to
 * latest, checks, and may start over; the saved score is how many events were in the right place.
 */
export default function Timeline({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const total = TIMELINE.length;
  // TIMELINE is in order, so an event is in the right place when its index is its position.
  const inPlace = picked.filter((idx, pos) => idx === pos).length;
  const right = checked && inPlace === total;
  const restart = () => {
    setPicked([]);
    setChecked(false);
  };
  return (
    <div className="card b5-sheet">
      <h3>{c("timeline.title")}</h3>
      <p className="sub">{c("timeline.intro")}</p>
      <div className="b5-timeline">
        {TIMELINE_SHOWN.map((idx) => {
          const pos = picked.indexOf(idx);
          return (
            <button key={idx} type="button" className={`b5-tl-item ${pos !== -1 ? "picked" : ""}`} disabled={checked || pos !== -1} onClick={() => setPicked((old) => [...old, idx])}>
              {pos !== -1 && <span className="b5-tl-badge">{pos + 1}</span>}
              {TIMELINE[idx].event}
            </button>
          );
        })}
      </div>
      {picked.length === total && !checked && (
        <button
          type="button"
          className="btn primary"
          onClick={(e) => {
            if (inPlace === total) cheer.right(e.currentTarget);
            else cheer.wrong();
            setChecked(true);
          }}
        >
          {c("timeline.check")}
        </button>
      )}
      {checked && (
        <>
          {right ? <Note title={c("timeline.right")}>{c("timeline.rightBody")}</Note> : <Note title={c("timeline.wrong")} tone="warning">{c("timeline.wrongBody")}</Note>}
          <div className="footer">
            <button type="button" className="btn" onClick={restart}>
              {c("timeline.again")}
            </button>
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: inPlace, total, topics: { sequence: { ok: right ? 1 : 0, bad: right ? 0 : 1 } } })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
      {picked.length > 0 && picked.length < total && (
        <p className="sub">
          {c("timeline.progress", { n: picked.length, total })}{" "}
          <button type="button" className="btn small" onClick={() => setPicked([])}>
            {c("timeline.restart")}
          </button>
        </p>
      )}
      <p className="sub b5-credit">{c("timeline.credit")}</p>
    </div>
  );
}
