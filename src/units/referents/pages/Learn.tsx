import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, helpHtml, lessonHtml } from "../../../content/referents";
import { c } from "../../../content/referents/strings";

/** The lesson: what a referent is, why, how to find one and its kinds, then matching, spotting, number words and possessives. */
export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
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
        <Html html={lessonHtml()} />
        {(["match", "find", "num", "own"] as const).map((topic) => (
          <section key={topic} className="card">
            <Html html={helpHtml(topic)} />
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
