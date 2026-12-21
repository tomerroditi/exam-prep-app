import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE, lessonHtml } from "../../../content/homonyms";
import { c, cList } from "../../../content/homonyms/strings";

type Lesson = "learnG" | "learnP";

/** The author's two lessons: homographs (`?lesson=learnG`) and homophones (`?lesson=learnP`). Cards lr1… are her jump targets. */
export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const lesson: Lesson = params.get("lesson") === "learnP" ? "learnP" : "learnG";
  const home = () => void navigate(base);
  const jump = cList(`learn.jump.${lesson}`);
  return (
    <>
      <div className="row" style={{ marginBlockEnd: 12 }}>
        <h2 lang={CONTENT_LOCALE} dir={CONTENT_DIR}>
          {c(`learn.title.${lesson}`)}
        </h2>
        <button type="button" className="btn home" onClick={home}>
          {t("common.toTasks")}
        </button>
      </div>
      <Content locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <nav className="jump">
          {jump.map((label, i) => (
            <a
              key={label}
              href={`#lr${i + 1}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`lr${i + 1}`)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {label}
            </a>
          ))}
        </nav>
        <Html key={lesson} html={lessonHtml(lesson)} />
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.toPractice")}
          </button>
        </div>
      </Content>
    </>
  );
}
