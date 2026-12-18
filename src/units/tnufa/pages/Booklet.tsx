// `/choveret/:n`: an exam's four texts on one page, as the national test's text booklet.
import { Link, Navigate, useParams } from "react-router";
import { EXAMS } from "../../../content/tnufa";
import { c } from "../../../content/tnufa/strings";
import { useBank } from "../context";
import { Part, TextOf, titleOf } from "./ExamPage";
import { BAND, TextBand } from "./Texts";

export default function Booklet() {
  const { base } = useBank();
  const exam = EXAMS.find((e) => String(e.n) === useParams().n);
  if (!exam) return <Navigate to={base} replace />;
  return (
    <div className="b5-page">
      <header className="card b5-panel">
        <h1>{c("booklet.title", { n: exam.n })}</h1>
        <p className="sub">{c("booklet.fact")}</p>
        <p>{c("booklet.intro")}</p>
      </header>
      {exam.sections.map((s, i) => (
        <Part key={s.key} label={c("exam.textLabel", { n: i + 1 })}>
          <TextBand n={i + 1} kind={c(`exam.kind.${s.key}`)} title={titleOf(exam, s.key)} color={BAND[s.key]} />
          <TextOf exam={exam} kind={s.key} id={`b${exam.n}`} />
          <p className="sub">{c(`exam.credit.${s.key}`)}</p>
        </Part>
      ))}
      <div className="b5-project-links">
        <Link className="btn primary" to={`${base}/mivhan/${exam.n}`}>
          {c("booklet.toQuestions")}
        </Link>
        <Link className="btn" to={base}>
          {c("unit.toBank")}
        </Link>
      </div>
      <p className="sub" style={{ textAlign: "center" }}>
        {c("booklet.theEnd")}
      </p>
    </div>
  );
}
