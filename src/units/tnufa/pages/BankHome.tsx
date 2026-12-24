// The bank's home, as on the author's site: the countdown to the national test, the plan and the
// simulation, the twelve exams, and how to practise. A teacher's preview adds her teacher's view
// and the answer sheets.
import { Link } from "react-router";
import { usePreview } from "../../../app/session";
import { EXAMS, TEST_DATE } from "../../../content/tnufa";
import { c } from "../../../content/tnufa/strings";
import { useBank } from "../context";
import { Part } from "./ExamPage";

/** Whole days until the national test (none once it is here). */
export function daysLeft(date: string, now = Date.now()): number {
  return Math.max(0, Math.ceil((new Date(`${date}T00:00:00`).getTime() - now) / 864e5));
}

export default function BankHome() {
  const { base } = useBank();
  const preview = usePreview();
  const left = daysLeft(TEST_DATE);
  return (
    <div className="b5-page">
      <div className="tn-hero">
        <p className="tn-kicker">{c("unit.kicker")}</p>
        <h1>{c("unit.heroTitle")}</h1>
        <div className="tn-rule" />
        <p>{c("unit.heroBody")}</p>
        <p className="tn-credit">{c("unit.credit")}</p>
      </div>
      <div className="b5-card b5-mini-yellow">
        <p className="b5-cardtitle">{c("unit.dateTitle")}</p>
        <p>
          <strong>{left === 0 ? c("unit.daysLeft_zero") : c("unit.daysLeft", { count: left })}</strong> {c("unit.dateBody")}
        </p>
        <div className="b5-project-links">
          <Link className="btn" to={`${base}/tochnit`}>
            {c("unit.toPlan")}
          </Link>
          <Link className="btn" to={`${base}/simulatsia`}>
            {c("unit.toSim")}
          </Link>
          {preview && (
            <Link className="btn" to={`${base}/mifteh/simulatsia`}>
              {c("unit.toSimKey")}
            </Link>
          )}
        </div>
      </div>
      <Part label={c("unit.examsLabel")} heading={c("unit.examsTitle")}>
        {EXAMS.map((e) => (
          <div key={e.n} className="b5-card b5-mini-teal">
            <p className="b5-cardtitle">{c("unit.examCard", { n: e.n, title: e.title })}</p>
            <div className="b5-project-links">
              <Link className="btn primary" to={`${base}/mivhan/${e.n}`}>
                {c("unit.toExam")}
              </Link>
              <Link className="btn" to={`${base}/choveret/${e.n}`}>
                {c("unit.toBooklet")}
              </Link>
              {preview && (
                <Link className="btn" to={`${base}/mifteh/${e.n}`}>
                  {c("unit.toKey")}
                </Link>
              )}
            </div>
          </div>
        ))}
        <p className="sub">
          {c("unit.examsNote")} {preview && c("unit.examsNoteTeacher")}
        </p>
      </Part>
      <Part label={c("unit.howLabel")} heading={c("unit.howTitle")}>
        <div className="b5-card b5-mini-teal">
          <p className="b5-cardtitle">{c("unit.how1Title")}</p>
          <p>{c("unit.how1")}</p>
        </div>
        <div className="b5-card b5-mini-pink">
          <p className="b5-cardtitle">{c("unit.how2Title")}</p>
          <p>{c("unit.how2")}</p>
        </div>
        <div className="b5-card b5-mini-orange">
          <p className="b5-cardtitle">{c("unit.how3Title")}</p>
          <p>{c("unit.how3")}</p>
          <Link className="btn primary" to={`${base}/simulatsia`}>
            {c("unit.toSimShort")}
          </Link>
        </div>
        <Link className="btn" to={`${base}/tochnit`}>
          {c("unit.toPlanFull")}
        </Link>
      </Part>
      <p className="sub">{c("unit.footNote")}</p>
      <p className="sub" style={{ textAlign: "center" }}>
        {c("unit.theEnd")}
      </p>
    </div>
  );
}
