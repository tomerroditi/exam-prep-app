import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, lessonHtml, LESSON_PARTS } from "../../../content/fact-opinion";
import { c, cList } from "../../../content/fact-opinion/strings";

/** The lesson: fact and opinion, can it be checked, one subject both ways, judging words, words of opinion and of fact, "the most", generalizations, a reasoned opinion, a wrong fact, four steps, and what to watch for. */
export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const home = () => void navigate(base);
  const jump = cList("learn.jump");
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
          {LESSON_PARTS.map((id, i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {jump[i]}
            </a>
          ))}
        </nav>
        <Html className="fo-lesson" html={lessonHtml()} />
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.toPractice")}
          </button>
        </div>
      </Content>
    </>
  );
}
