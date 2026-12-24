import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CATS, CONTENT_DIR, CONTENT_LOCALE, MAIN, WORDS, shown, type Category } from "../../../content/connectives";
import { c, cList } from "../../../content/connectives/strings";

const ORDER: Category[] = [...MAIN, "example"];
/** The lesson's parts, in the author's order; the groups are the fourth. */
const PARTS = ["what", "how", "causeOrResult", "groups", "notice"] as const;

/** The lesson: what a connective is, how to choose one, cause or result, every group with its words, and common mistakes. */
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
          {PARTS.map((part, i) => (
            <a
              key={part}
              href={`#lesson-${part}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`lesson-${part}`)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {jump[i]}
            </a>
          ))}
        </nav>
        {PARTS.map((part) =>
          part === "groups" ? (
            <section key={part} id="lesson-groups">
              <h2 style={{ margin: "18px 0 8px" }}>{c("learn.groups")}</h2>
              {ORDER.map((key) => {
                const cat = CATS[key];
                return (
                  <div key={key} className="card cat" style={{ ["--c" as string]: cat.hex }}>
                    <h3>
                      {cat.n} <span className="cat-q">{cat.q}</span>
                    </h3>
                    <div>{cat.d}</div>
                    <div className="chips">
                      {WORDS.filter((w) => w.c === key).map((w) => (
                        <span key={w.w} className="chip">
                          {shown(w.w)}
                        </span>
                      ))}
                    </div>
                    <div className="ex">
                      {c("learn.example")}
                      <Html as="span" html={cat.ex} />
                    </div>
                  </div>
                );
              })}
            </section>
          ) : (
            <section key={part} id={`lesson-${part}`} className="card">
              <Html html={c(`learn.${part}`)} />
            </section>
          ),
        )}
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.ready")}
          </button>
        </div>
      </Content>
    </>
  );
}
