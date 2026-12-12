import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, LESSON_HTML } from "../../../content/referents";
import { c } from "../../../content/referents/strings";

/** The lesson: what a referent is, why we use them, how to find what one means, the kinds, and agreement. */
export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const home = () => void navigate(base);
  return (
    <>
      <div className="row" style={{ marginBlockEnd: 12 }}>
        <h2 lang={CONTENT_LOCALE} dir={CONTENT_DIR}>
          🔍 {c("acts.learn.n")}
        </h2>
        <button type="button" className="btn home" onClick={home}>
          {t("common.toTasks")}
        </button>
      </div>
      <Content locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <Html html={LESSON_HTML} />
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.toPractice")}
          </button>
        </div>
      </Content>
    </>
  );
}
