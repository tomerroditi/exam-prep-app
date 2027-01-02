// Floor 4's group task: who does what, how to work, where to write, and how it went. The map is
// drawn on a large sheet of paper; the sentences are written here, checked and sent to the teacher.
// Nothing written here is saved: it lives while the floor is open.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLeaveGuard } from "../../../components/LeaveGuard";
import { GROUP_CHECKLIST, GROUP_ROLES, GROUP_RUBRIC, GROUP_STEPS, SENTENCE_STARTERS } from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import { SendToTeacher } from "../../kit/building/SendToTeacher";
import { Checklist, Note, Panel } from "../../kit/building/widgets";
import type { Session } from "../../../data/types";
import { GroupDone } from "./GroupDone";
import { hasWriting, MAX_STATIONS, MIN_STATIONS, missingIn, withStarter, type GroupWork, type Station } from "../groupWork";

const LEVELS = ["rubricOk", "rubricGood", "rubricGreat"] as const;

export function GroupTask({ session, work, onChange }: { session: Session; work: GroupWork; onChange: (work: GroupWork) => void }) {
  const { t } = useTranslation();
  const [checked, setChecked] = useState(false);
  // The station a tapped sentence opener goes into.
  const [current, setCurrent] = useState(0);
  const guard = useLeaveGuard(hasWriting(work), t("play.leaveConfirm"));
  const missing = missingIn(work);
  const change = (part: Partial<GroupWork>) => {
    setChecked(false);
    onChange({ ...work, ...part });
  };
  const setStation = (i: number, part: Partial<Station>) => change({ stations: work.stations.map((s, k) => (k === i ? { ...s, ...part } : s)) });
  const open = (starter: string) => {
    const i = Math.min(current, work.stations.length - 1);
    setStation(i, { sentence: withStarter(work.stations[i].sentence, starter) });
    document.getElementById(`group-s-${i}`)?.focus();
  };
  const toAnswers = () => {
    const first = document.getElementById("group-p-0");
    first?.focus({ preventScroll: true });
    first?.closest("fieldset")?.scrollIntoView({ block: "center" });
  };
  const message = [
    { label: c("group.nameLabel"), text: work.groupName },
    { label: c("group.members"), text: work.names.map((n, i) => (n.trim() ? `${GROUP_ROLES[i].name}: ${n.trim()}` : "")).filter(Boolean).join("\n") },
    ...work.stations.map((s, i) => ({ label: c("group.stationOf", { n: i + 1, place: s.place.trim() }), text: s.sentence })),
    ...(work.marks.some((m) => m !== null)
      ? [{ label: c("f4.rubricSub"), text: GROUP_RUBRIC.map((r, i) => (work.marks[i] === null ? "" : `${r.what}: ${c(`f4.${LEVELS[work.marks[i]]}`)}`)).filter(Boolean).join("\n") }]
      : []),
  ];

  return (
    <>
      <Panel title={c("f4.groupTitle")}>
        <div className="group-goal">
          <b>{c("group.goalTitle")}</b>
          <p>{c("group.goal")}</p>
          <button type="button" className="btn primary" onClick={toAnswers}>
            {c("group.toAnswers")}
          </button>{" "}
          <button type="button" className="btn" onClick={() => document.getElementById("group-done")?.scrollIntoView({ block: "center" })}>
            {c("group.toDone")}
          </button>
        </div>
        <div className="group-station s0">
          <b>{c("group.exampleTitle")}</b>
          <p>{c("group.examplePlace")}</p>
          <p>{c("group.exampleSentence")}</p>
        </div>
        <p>{c("group.intro")}</p>
        <div className="tip blue">
          <b>{c("group.whereTitle")}</b>
          <ul className="group-where">
            <li>{c("group.whereScreen")}</li>
            <li>{c("group.wherePaper")}</li>
          </ul>
        </div>
      </Panel>

      <Panel title={c("group.part1")}>
        <p>{c("group.rolesHow")}</p>
        <div className="b5-names">
          {GROUP_ROLES.map((r, i) => (
            <label key={r.name} className="field group-role">
              <b>
                {r.emoji} {r.name}
              </b>
              <span>{r.desc}</span>
              <input className="text" dir="auto" autoComplete="off" placeholder={c("group.namePlaceholder")} value={work.names[i]} onChange={(e) => change({ names: work.names.map((n, k) => (k === i ? e.target.value : n)) })} />
            </label>
          ))}
        </div>
      </Panel>

      <Panel title={c("group.part2")}>
        <p>{c("group.stepsHow")}</p>
        <Checklist items={GROUP_STEPS} />
        <div className="tip blue">
          <b>{c("f4.tipTitle")}</b> {c("f4.tip")}
        </div>
      </Panel>

      <Panel title={c("group.part3")} tint="blue">
        <p>{c("group.writeHow")}</p>
        <label className="field">
          <b>{c("group.nameLabel")}</b>
          <input className="text" dir="auto" autoComplete="off" value={work.groupName} onChange={(e) => change({ groupName: e.target.value })} />
        </label>
        <p className="sub">{c("group.startersHow")}</p>
        <div className="chips">
          {SENTENCE_STARTERS.map((s) => (
            <button key={s} type="button" className="chip pick" onClick={() => open(s)}>
              {s}
            </button>
          ))}
        </div>
        {work.stations.map((s, i) => (
          <fieldset key={i} className={`group-station s${i % 6} ${i === current ? "current" : ""}`} onFocus={() => setCurrent(i)}>
            <legend>{c("group.station", { n: i + 1 })}</legend>
            <label className="field">
              <span>{c("group.place")}</span>
              <input id={`group-p-${i}`} className="text" dir="auto" autoComplete="off" placeholder={c("group.placeHint")} value={s.place} onChange={(e) => setStation(i, { place: e.target.value })} />
            </label>
            <label className="field">
              <span>{c("group.sentence")}</span>
              <textarea id={`group-s-${i}`} className="text" dir="auto" rows={2} placeholder={c("group.sentenceHint")} value={s.sentence} onChange={(e) => setStation(i, { sentence: e.target.value })} />
            </label>
          </fieldset>
        ))}
        <div className="footer">
          {work.stations.length < MAX_STATIONS && (
            <button type="button" className="btn" onClick={() => change({ stations: [...work.stations, { place: "", sentence: "" }] })}>
              {c("group.add")}
            </button>
          )}
          {work.stations.length > MIN_STATIONS && (
            <button type="button" className="btn" onClick={() => change({ stations: work.stations.slice(0, -1) })}>
              {c("group.remove", { n: work.stations.length })}
            </button>
          )}
        </div>
      </Panel>

      <Panel title={c("group.part4")}>
        <p>{c("group.rubricHow")}</p>
        {GROUP_RUBRIC.map((r, i) => (
          <div key={r.what} className="group-mark" role="radiogroup" aria-label={r.what}>
            <b>{r.what}</b>
            <div>
              {[r.ok, r.good, r.great].map((text, k) => (
                <button key={text} type="button" role="radio" aria-checked={work.marks[i] === k} className={`opt ${work.marks[i] === k ? "picked" : ""}`} onClick={() => onChange({ ...work, marks: work.marks.map((m, j) => (j === i ? k : m)) })}>
                  <b>{c(`f4.${LEVELS[k]}`)}</b>
                  <span>{text}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        <h4>{c("f4.checklistTitle")}</h4>
        <Checklist items={GROUP_CHECKLIST} />
        <div className="footer">
          <button type="button" className="btn primary" onClick={() => setChecked(true)}>
            {c("group.check")}
          </button>
        </div>
        {checked &&
          (missing.length ? (
            <Note title={c("group.missing")} tone="warning">
              <ul>
                {missing.map((m) => (
                  <li key={JSON.stringify(m)}>{c(`group.need.${m.what}`, { n: "station" in m ? m.station : 0 })}</li>
                ))}
              </ul>
            </Note>
          ) : (
            <>
              <Note title={c("group.full")}>{c("group.fullBody")}</Note>
              <SendToTeacher strings="groupSend" parts={message} />
            </>
          ))}
        <p className="sub">{c("group.notSaved")}</p>
      </Panel>
      <GroupDone session={session} groupmates={work.names.map((n) => n.trim()).filter(Boolean).join(", ")} />
      {guard}
    </>
  );
}
