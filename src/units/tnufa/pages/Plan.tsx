// `/tochnit`: the author's practice plan, week by week until the national test.
import { Link } from "react-router";
import { PLAN_TOOLS, WEEKS } from "../../../content/tnufa";
import { c } from "../../../content/tnufa/strings";
import { Note } from "../../kit/building/widgets";
import { useBank } from "../context";
import { Part } from "./ExamPage";

export default function Plan() {
  const { base } = useBank();
  return (
    <div className="b5-page">
      <header className="card b5-panel">
        <h1>{c("plan.title")}</h1>
        <p className="sub">{c("plan.fact")}</p>
      </header>
      <Note title={c("plan.ideaTitle")}>{c("plan.idea")}</Note>
      {WEEKS.map((w) => (
        <Part key={w.label} label={w.label} heading={w.title}>
          <p>
            <strong>{c("plan.aim")}</strong> {w.aim}
          </p>
          <p className="tn-section-label">{c("plan.inClassSub")}</p>
          <h4>{c("plan.inClass")}</h4>
          <ul>
            {w.lesson.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="tn-section-label">{c("plan.homeSub")}</p>
          <h4>{c("plan.home")}</h4>
          <p>{w.home}</p>
          <Note title={c("plan.checkTitle")}>{w.check}</Note>
        </Part>
      ))}
      <Part label={c("plan.toolsLabel")} heading={c("plan.toolsTitle")}>
        <ul>
          {PLAN_TOOLS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Part>
      <div className="b5-project-links">
        <Link className="btn primary" to={`${base}/mivhan/1`}>
          {c("plan.toExam1")}
        </Link>
        <Link className="btn" to={base}>
          {c("unit.toBank")}
        </Link>
      </div>
      <p className="sub" style={{ textAlign: "center" }}>
        {c("plan.theEnd")}
      </p>
    </div>
  );
}
