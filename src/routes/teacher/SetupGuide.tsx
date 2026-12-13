import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { SetupStepId, TeacherSetup } from "../../domain/teacherSetup";

/** The getting-started checklist: each step from sign-up to a class that plays, the next one marked. */
export default function SetupGuide({ setup, actions = {} }: { setup: TeacherSetup; actions?: Partial<Record<SetupStepId, ReactNode>> }) {
  const { t } = useTranslation();
  const doneCount = setup.steps.filter((s) => s.done).length;
  return (
    <section className="card" aria-labelledby="setup-title">
      <div className="row">
        <h2 id="setup-title">{t("setup.title")}</h2>
        <span className="sub">{t("setup.progress", { done: doneCount, total: setup.steps.length })}</span>
      </div>
      <ol className="setup-steps">
        {setup.steps.map((step, i) => {
          const now = step.id === setup.next;
          return (
            <li key={step.id} className={step.done ? "done" : now ? "now" : undefined} aria-current={now ? "step" : undefined}>
              <span className="setup-mark" aria-hidden="true">
                {step.done ? "✓" : i + 1}
              </span>
              <div>
                <b>{t(`setup.steps.${step.id}.title`)}</b>
                <span className="sr-only">{step.done ? t("setup.done") : now ? t("setup.now") : ""}</span>
                {!step.done && <p className="sub">{t(`setup.steps.${step.id}.body`)}</p>}
                {now && actions[step.id]}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="sub">{t("setup.then")}</p>
    </section>
  );
}
