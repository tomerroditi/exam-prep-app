import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, lessonHtml } from "../../../content/roots";
import { c, cList } from "../../../content/roots/strings";

/** The lesson cards' ids in the author's lesson (lr1…lr7), in order. */
const PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7"];

/** The lesson: what a root is, why we need one, how to find it, added letters, a family or not, in a sentence, spelling. */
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
          {PARTS.map((id, i) => (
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
        <Html html={lessonHtml()} />
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.toPractice")}
          </button>
        </div>
      </Content>
    </>
  );
}
