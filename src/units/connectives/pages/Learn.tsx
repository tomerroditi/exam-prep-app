import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Content, Html } from "../../../components/ui";
import { CATS, CONTENT_DIR, CONTENT_LOCALE, MAIN, WORDS, shown, type Category } from "../../../content/connectives";
import { c } from "../../../content/connectives/strings";
import { LEVEL_COUNT } from "../config";

const ORDER: Category[] = [...MAIN, "example"];

/** The dictionary of connectives: every group with its question, its words and an example. */
export default function Learn({ base }: { base: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // The level the child picked on the unit page: words of a harder level are shown pale.
  const asked = Number(params.get("level"));
  const level = Number.isInteger(asked) && asked >= 0 && asked < LEVEL_COUNT ? asked : 0;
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
        <Html className="tip" html={c("learn.tip")} />
        <Html className="tip blue" html={c("learn.causeOrResult")} />
        {ORDER.map((key) => {
          const cat = CATS[key];
          return (
            <section key={key} className="card cat" style={{ ["--c" as string]: cat.hex }}>
              <h3>
                {cat.n} <span className="cat-q">{cat.q}</span>
              </h3>
              <div>{cat.d}</div>
              <div className="chips">
                {WORDS.filter((w) => w.c === key).map((w) => (
                  <span key={w.w} className={`chip ${w.l > level ? "pale" : ""}`}>
                    {shown(w.w)}
                    <small>{t(`levels.${w.l}`, { lng: CONTENT_LOCALE })}</small>
                  </span>
                ))}
              </div>
              <div className="ex">
                {c("learn.example")}
                <Html as="span" html={cat.ex} />
              </div>
            </section>
          );
        })}
        <p className="sub">{c("learn.paleNote")}</p>
        <div className="footer">
          <button type="button" className="btn primary" onClick={home}>
            {c("learn.ready")}
          </button>
        </div>
      </Content>
    </>
  );
}
