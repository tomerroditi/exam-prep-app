// One exam as on the author's site: each text behind its button with its questions after it, a
// summary of the points, and the separate language section. The simulation is the same page with
// three texts and a timer. A finished exam's score is saved for the teacher, and of an exam left
// in the middle, how many questions were answered (in a preview nothing is saved); what a child
// typed is not.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { usePreview, useRecordAttempt } from "../../../app/session";
import { Html } from "../../../components/ui";
import { EXAMS, LASHON_AREAS, lashonOf, SIM, SIM_MINUTES, UNIT_ID } from "../../../content/tnufa";
import { c, cList } from "../../../content/tnufa/strings";
import type { TopicTally } from "../../../data/types";
import { shouldSaveUnfinished, unfinishedId } from "../../../domain/unfinished";
import { Note } from "../../kit/building/widgets";
import { record } from "../../kit/util";
import { examId, lashonId, SIM_ID } from "../config";
import { SheetProvider, useBank, useSheet } from "../context";
import { totals } from "../scoring";
import type { Exam, Item, Section, TextKey } from "../types";
import { ItemView, StrategyStrip } from "./Items";
import { BAND, MarkableAd, MarkerPage, MarkableParagraphs, MarkedComic, TextBand, TextToggle } from "./Texts";

/** The points of the marked answers (45) and of the written ones (55), as the author's summary names them. */
const MARKED_WORTH = 45;
const WRITTEN_WORTH = 55;

/** A text of the exam, by its kind. `id` keeps its marker colours apart from the booklet's. */
export function TextOf({ exam, kind, id }: { exam: Exam; kind: TextKey; id: string }) {
  if (kind === "comic") return exam.comic ? <MarkedComic id={`${id}-comic`} panels={exam.comic.panels} /> : null;
  if (kind === "ad") return <MarkableAd id={`${id}-ad`} ad={exam.ad} />;
  return <MarkableParagraphs id={`${id}-${kind}`} text={exam[kind]} />;
}
export const titleOf = (exam: Exam, kind: TextKey) => (kind === "comic" ? exam.comic?.title ?? "" : kind === "ad" ? exam.ad.title : exam[kind].title);

/** A part of a page under its small label, as the author's pages are laid out. */
export function Part({ label, heading, children }: { label: string; heading?: string; children: ReactNode }) {
  return (
    <section className="card b5-panel">
      <p className="tn-section-label">{label}</p>
      {heading && <h3>{heading}</h3>}
      {children}
    </section>
  );
}

/**
 * Saves a sheet's score once every question of it is checked, and again whenever the total
 * improves (an open answer can be checked again). Each question is tallied under its topic:
 * right when it got all its points.
 */
function useSaveWhenDone(activityId: string, items: Item[], topicOf: (item: Item) => string, worth: number) {
  const bank = useBank();
  const { pts } = useSheet();
  const save = useRecordAttempt(bank.session);
  const { total, answered } = totals(items, pts);
  const done = answered === items.length;
  useEffect(() => {
    if (!done || (bank.savedBest[activityId] ?? -1) >= total) return;
    bank.savedBest[activityId] = total;
    const topics: Record<string, TopicTally> = {};
    items.forEach((i) => record(topics, topicOf(i), pts[i.n] === i.worth));
    save.mutate({ unitId: UNIT_ID, activityId, level: 0, score: Math.round((total / worth) * 100), correct: items.filter((i) => pts[i.n] === i.worth).length, total: items.length, topics });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, total]);
  useSaveUnfinished(activityId, answered, items.length);
  return { saved: save.isSuccess, failed: save.isError };
}

/**
 * Saves how far a child got in a sheet they have not finished: while they work, and when they
 * leave the page or the tab goes to the background.
 */
function useSaveUnfinished(activityId: string, answered: number, total: number) {
  const bank = useBank();
  const { mutate } = useRecordAttempt(bank.session);
  const save = (leaving: boolean) => {
    if (answered >= total || !shouldSaveUnfinished(answered, bank.savedAnswered[activityId] ?? 0, leaving)) return;
    bank.savedAnswered[activityId] = answered;
    mutate({ unitId: UNIT_ID, activityId: unfinishedId(activityId), level: 0, score: 0, correct: answered, total, topics: {} });
  };
  // The listeners below are set once per sheet and always call the latest `save`.
  const latest = useRef(save);
  useEffect(() => {
    latest.current = save;
    save(false);
  });
  useEffect(() => {
    const onHidden = () => document.visibilityState === "hidden" && latest.current(true);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      latest.current(true);
    };
  }, [activityId]);
}

function SavedNote({ saved, failed }: { saved: boolean; failed: boolean }) {
  const { t } = useTranslation();
  const preview = usePreview();
  if (preview) return saved ? <p className="sub">{t("preview.notSaved")}</p> : null;
  if (failed) return <p className="sub">{c("save.failed")}</p>;
  return saved ? <p className="sub">{c("save.saved")}</p> : null;
}

function Summary({ exam, activityId, sim }: { exam: Exam; activityId: string; sim?: boolean }) {
  const items = exam.sections.flatMap((s) => s.items);
  const worth = items.reduce((s, i) => s + i.worth, 0);
  const { pts } = useSheet();
  const { total, marked, written, answered } = totals(items, pts);
  const percent = Math.round((total / worth) * 100);
  const saved = useSaveWhenDone(activityId, items, (i) => exam.strategy[i.n] ?? "horaa", worth);
  const status = sim ? (answered === items.length ? c("sim.allChecked") : c("sim.left", { n: items.length - answered })) : answered === items.length ? c(percent >= 85 ? "exam.passed" : "exam.again") : c("exam.left", { n: items.length - answered });
  return (
    <Part label={c("exam.summaryLabel")} heading={c(sim ? "sim.summaryTitle" : "exam.summaryTitle")}>
      <Note title={c("exam.score", { total, worth, percent })} tone={percent >= 85 ? "note" : "warning"}>
        {c("exam.marked", { n: marked, worth: MARKED_WORTH })}
        <br />
        {c("exam.written", { n: written, worth: WRITTEN_WORTH })}
        <br />
        {status}
      </Note>
      <SavedNote {...saved} />
      {!sim && <p className="sub">{c("exam.summaryNote")}</p>}
      {usePreview() && <p className="sub">{c("exam.keyTotal", { n: worth })}</p>}
    </Part>
  );
}

function TextSection({ exam, section, index }: { exam: Exam; section: Section; index: number }) {
  const n = index + 1;
  const title = titleOf(exam, section.key);
  return (
    <Part label={c("exam.textLabel", { n })}>
      <TextBand n={n} kind={c(`exam.kind.${section.key}`)} title={title} color={BAND[section.key]} />
      {exam.n > 0 && <p>{c(`exam.readHow.${section.key}`)}</p>}
      <TextToggle label={c(`exam.open.${section.key}`, { title })}>
        <TextOf exam={exam} kind={section.key} id={`e${exam.n}`} />
        <p className="sub">{c(`exam.credit.${section.key}`)}</p>
      </TextToggle>
      <h4>{c("exam.questionsFor", { n, title })}</h4>
      {section.items.map((i) => (
        <ItemView key={i.n} item={i} strategy={exam.strategy[i.n]} />
      ))}
    </Part>
  );
}

function ShoreshBlock() {
  return (
    <div className="b5-card b5-mini-teal">
      <p className="b5-cardtitle">{c("lashon.shoresh.title")}</p>
      <Html html={c("lashon.shoresh.html")} />
    </div>
  );
}

const GUF = [
  { soft: "#E7F3EE", strong: "#1F6B4F" },
  { soft: "#FDF0E2", strong: "#A65A12" },
  { soft: "#EDE9F8", strong: "#4B3A80" },
];
function GufimBlock() {
  const rows = cList("lashon.gufim.rows") as unknown as { label: string; cells: string[] }[];
  return (
    <div className="b5-card b5-mini-teal">
      <p className="b5-cardtitle">{c("lashon.gufim.title")}</p>
      <Html html={c("lashon.gufim.intro")} />
      <table className="tn-guf">
        <thead>
          <tr>
            <th style={{ background: "transparent" }} />
            {cList("lashon.gufim.head").map((h, i) => (
              <th key={h} style={{ ["--soft" as string]: GUF[i].soft, ["--strong" as string]: GUF[i].strong }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th style={{ background: "transparent", ["--strong" as string]: "#4B3A80" }}>{r.label}</th>
              {r.cells.map((cell, i) => (
                <td key={cell} style={{ ["--soft" as string]: GUF[i].soft, ["--strong" as string]: GUF[i].strong }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Html html={c("lashon.gufim.after")} />
    </div>
  );
}

/** The language section after an exam: its own score, outside the exam's 100 points. */
function LashonSection({ exam }: { exam: Exam }) {
  const items = lashonOf(exam.n);
  const { pts } = useSheet();
  const worth = items.reduce((s, i) => s + i.worth, 0);
  const got = items.reduce((s, i) => s + (pts[i.n] ?? 0), 0);
  const saved = useSaveWhenDone(lashonId(exam.n), items, (i) => `area${(i as (typeof items)[number]).area}`, worth);
  if (!items.length) return null;
  return (
    <Part label={c("lashon.label")} heading={c("lashon.title")}>
      <p>{c("lashon.intro")}</p>
      {LASHON_AREAS.map((area) => {
        const mine = items.filter((i) => i.area === area.key);
        if (!mine.length) return null;
        return (
          <div key={area.key} style={{ marginBlockStart: 18 }}>
            <p className="b5-cardtitle">{area.name}</p>
            <p>{area.tip}</p>
            {area.key === "B" && <ShoreshBlock />}
            {area.key === "D" && <GufimBlock />}
            {mine.map((i) => (
              <div key={i.n}>
                <TextToggle label={c("lashon.openSrc", { src: c(`lashon.src.${i.src}`) })}>
                  <TextOf exam={exam} kind={i.src} id={`l${exam.n}`} />
                </TextToggle>
                <ItemView item={i} strategy="horaa" />
              </div>
            ))}
          </div>
        );
      })}
      <Note title={c("lashon.score", { got, worth })}>{c("lashon.scoreNote")}</Note>
      <SavedNote {...saved} />
    </Part>
  );
}

function BackToBank() {
  const { base } = useBank();
  return (
    <Link className="btn" to={base}>
      {c("unit.toBank")}
    </Link>
  );
}

/** `/mivhan/:n`: one of the twelve exams. */
export function ExamPage() {
  const { base } = useBank();
  const exam = EXAMS.find((e) => String(e.n) === useParams().n);
  if (!exam) return <Navigate to={base} replace />;
  return (
    <div className="b5-page">
      <header className="card b5-panel">
        <h1>{c("exam.title", { n: exam.n, title: exam.title })}</h1>
        <p className="sub">{c("exam.fact")}</p>
        <p>{c("exam.intro")}</p>
      </header>
      <Note title={c("exam.builtTitle")}>{c("exam.built")}</Note>
      <StrategyStrip />
      <div className="b5-card b5-mini-teal">
        <p className="b5-cardtitle">{c("exam.twoTitle")}</p>
        <p>{c("exam.two")}</p>
        <Link className="btn" to={`${base}/choveret/${exam.n}`}>
          {c("exam.toBookletFull")}
        </Link>
      </div>
      <MarkerPage>
      <SheetProvider value={examId(exam.n)}>
        {exam.sections.map((s, i) => (
          <TextSection key={s.key} exam={exam} section={s} index={i} />
        ))}
        <Summary exam={exam} activityId={examId(exam.n)} />
      </SheetProvider>
      <BackToBank />
      <SheetProvider value={lashonId(exam.n)}>
        <LashonSection exam={exam} />
      </SheetProvider>
      </MarkerPage>
      <p className="sub" style={{ textAlign: "center" }}>
        {c("exam.theEnd")}
      </p>
    </div>
  );
}

const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

function Timer() {
  const [left, setLeft] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((v) => (v === null ? null : Math.max(0, v - 1))), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  return (
    <div className="b5-card b5-mini-yellow">
      <p className="b5-cardtitle">{c("sim.timerTitle")}</p>
      <p className={left !== null ? "tn-timer" : undefined} role="timer" aria-live="off">
        {left === null ? c("sim.timerIdle") : left > 0 ? c("sim.timerLeft", { clock: clock(left) }) : c("sim.timerOver")}
      </p>
      <div className="b5-project-links">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setLeft(SIM_MINUTES * 60);
            setRunning(true);
          }}
        >
          {c("sim.start")}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setRunning(false);
            setLeft(null);
          }}
        >
          {c("sim.stop")}
        </button>
      </div>
    </div>
  );
}

/** `/simulatsia`: the full simulation, 90 minutes. */
export function SimPage() {
  return (
    <div className="b5-page">
      <header className="card b5-panel">
        <h1>{c("sim.title")}</h1>
        <p className="sub">{c("sim.fact")}</p>
        <p>{c("sim.intro")}</p>
      </header>
      <Timer />
      <Note title={c("sim.builtTitle")}>{c("sim.built")}</Note>
      <StrategyStrip />
      <MarkerPage>
      <SheetProvider value={SIM_ID}>
        {SIM.sections.map((s, i) => (
          <TextSection key={s.key} exam={SIM} section={s} index={i} />
        ))}
        <Summary exam={SIM} activityId={SIM_ID} sim />
      </SheetProvider>
      <BackToBank />
      </MarkerPage>
      <p className="sub" style={{ textAlign: "center" }}>
        {c("sim.theEnd")}
      </p>
    </div>
  );
}
