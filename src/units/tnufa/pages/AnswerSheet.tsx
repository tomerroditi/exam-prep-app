// `/mifteh/:n`: an exam's answer key, to check on paper and print. For the class's teacher only:
// it opens in a teacher's preview; a student is sent back to the bank.
import { Link, Navigate, useParams } from "react-router";
import { usePreview } from "../../../app/session";
import { EXAMS, SIM } from "../../../content/tnufa";
import { c } from "../../../content/tnufa/strings";
import { useBank } from "../context";
import type { Item } from "../types";

export function answerOf(item: Item): { answer: string; extra?: string } {
  switch (item.kind) {
    case "mc":
      return { answer: item.options[item.correct] };
    case "multi":
      return { answer: item.correct.map((i) => item.options[i]).join(" • ") };
    case "fill":
      return { answer: item.answers.map((a, i) => `(${i + 1}) ${a.join(" / ")}`).join("   ") };
    case "table":
      return { answer: item.answers.map((a, i) => `${item.rows[i]} — ${a}`).join(" • ") };
    case "order":
      return {
        answer: item.items
          .map((t, i) => ({ t, n: item.order[i] }))
          .sort((a, b) => a.n - b.n)
          .map((x, i) => `${i + 1}. ${x.t}`)
          .join(" • "),
      };
    case "open":
      return { answer: c("key.keyPoints", { a: item.points.map((p) => p.label).join(" • ") }), extra: c("key.model", { a: item.model, rubric: item.rubric.join("/") }) };
  }
}

export default function AnswerSheet() {
  const { base } = useBank();
  const preview = usePreview();
  const { n } = useParams();
  const exam = n === "simulatsia" ? SIM : EXAMS.find((e) => String(e.n) === n);
  if (!preview || !exam) return <Navigate to={base} replace />;
  const label = exam.n === 0 ? c("key.sim") : c("key.exam", { n: exam.n, title: exam.title });
  const items = exam.sections.flatMap((s) => s.items);
  return (
    <div className="b5-page">
      <div className="no-print b5-project-links">
        <button type="button" className="btn primary" onClick={() => window.print()}>
          {c("key.print")}
        </button>
        <Link className="btn" to={base}>
          {c("unit.toBank")}
        </Link>
      </div>
      <h1 className="key-title">{c("key.title", { label })}</h1>
      <p className="key-sub">{c("key.sub", { items: items.length, total: items.reduce((s, i) => s + i.worth, 0) })}</p>
      {exam.sections.map((sec) => (
        <div key={sec.key} className="key-sec">
          <h2 className="key-sec-title">{sec.label}</h2>
          <table className="key-table">
            <thead>
              <tr>
                <th className="key-n">{c("key.item")}</th>
                <th className="key-kind">{c("key.kind")}</th>
                <th className="key-n">{c("key.points")}</th>
                <th>{c("key.answer")}</th>
              </tr>
            </thead>
            <tbody>
              {sec.items.map((it) => {
                const a = answerOf(it);
                return (
                  <tr key={it.n}>
                    <td className="key-n">{it.n}</td>
                    <td className="key-kind">{c(`key.kinds.${it.kind}`)}</td>
                    <td className="key-n">{it.worth}</td>
                    <td>
                      {a.answer}
                      {a.extra && (
                        <>
                          <br />
                          <span className="key-extra">{a.extra}</span>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
      <p className="key-foot">{c("key.theEnd")}</p>
    </div>
  );
}
