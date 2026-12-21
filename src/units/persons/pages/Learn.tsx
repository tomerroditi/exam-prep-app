import { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, GCOL, T, VERBS, conjTableHtml, helpHtml } from "../../../content/persons";
import { c } from "../../../content/persons/strings";

type Section = "pron" | "tense" | "eitan" | "conj" | "imp" | "agree";
const SECTIONS: Section[] = ["pron", "tense", "eitan", "conj", "imp", "agree"];
const COLORS: Record<Section, string> = { pron: GCOL[1], tense: T.past.c, eitan: "#0e7490", conj: T.fut.c, imp: T.imp.c, agree: GCOL[3] };

/** The lesson: persons, tenses, the future's first letters, a conjugation table for any verb, the imperative, agreement. */
export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [verbIndex, setVerbIndex] = useState(0);
  const verb = VERBS[verbIndex];
  const home = () => void navigate(base);
  return (
    <>
      <div className="row" style={{ marginBlockEnd: 12 }}>
        <h2 lang={CONTENT_LOCALE} dir={CONTENT_DIR}>
          {c("acts.learn.n")} 📖
        </h2>
        <button type="button" className="btn home" onClick={home}>
          {t("common.toTasks")}
        </button>
      </div>
      <Content locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <nav className="jump">
          {SECTIONS.map((section) => (
            <a
              key={section}
              href={`#lesson-${section}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`lesson-${section}`)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {c(`learn.jump.${section}`)}
            </a>
          ))}
        </nav>
        {SECTIONS.map((section) => (
          <section key={section} id={`lesson-${section}`} className="card cat" style={{ ["--c" as string]: COLORS[section] }}>
            {section === "conj" ? (
              <>
                <h3>{c("learn.tableTitle")}</h3>
                <p style={{ margin: 0 }}>{c("learn.tableIntro")}</p>
                <div className="chips">
                  {VERBS.map((v, i) => (
                    <button key={v.inf} type="button" className={`chip pick ${i === verbIndex ? "on" : ""}`} aria-pressed={i === verbIndex} onClick={() => setVerbIndex(i)}>
                      {v.inf}
                    </button>
                  ))}
                </div>
                <Html html={conjTableHtml(verb)} />
                <Html className="tip" html={c("learn.tableNote", { m: verb.f.past[1], f: verb.f.past[2] })} />
              </>
            ) : (
              <Html html={helpHtml(section)} />
            )}
            {section === "pron" && <Html className="ex" html={c("learn.exPron")} />}
            {section === "tense" && <Html className="ex" html={c("learn.exTense", { past: T.past.c, pres: T.pres.c, fut: T.fut.c })} />}
            {section === "imp" && <Html className="ex" html={c("learn.exImp")} />}
          </section>
        ))}
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.toPractice")}
          </button>
        </div>
      </Content>
    </>
  );
}
