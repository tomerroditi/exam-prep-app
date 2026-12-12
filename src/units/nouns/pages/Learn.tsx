import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, lessonHtml, type Topic } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";

const SECTIONS: { topic: Topic; color: string }[] = [
  { topic: "noun", color: "var(--c1)" },
  { topic: "kind", color: "var(--c3)" },
  { topic: "gender", color: "var(--c4)" },
  { topic: "number", color: "var(--c2)" },
  { topic: "agree", color: "var(--c5)" },
  { topic: "find", color: "var(--c1)" },
];

export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const home = () => void navigate(base);
  return (
    <>
      <div className="row" style={{ marginBlockEnd: 12 }}>
        <h2>
          {c("acts.learn.n")} 📖
        </h2>
        <button type="button" className="btn home" onClick={home}>
          {t("common.toTasks")}
        </button>
      </div>
      <Content locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <nav className="jump">
          {SECTIONS.map(({ topic }) => (
            <a
              key={topic}
              href={`#lesson-${topic}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`lesson-${topic}`)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {c(`learn.jump.${topic}`)}
            </a>
          ))}
        </nav>
        {SECTIONS.map(({ topic, color }) => (
          <section key={topic} id={`lesson-${topic}`} className="card cat" style={{ ["--c" as string]: color }}>
            <Html html={lessonHtml(topic)} />
            {topic === "noun" && <Html className="ex" html={c("learn.contextExample")} />}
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
