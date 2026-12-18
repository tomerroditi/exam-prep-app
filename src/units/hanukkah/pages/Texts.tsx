import { AD, ARTICLE, ARTICLE_PANEL, ARTICLE_TITLE, COMIC, COMIC_TITLE, MEDIA, STORY, STORY_TITLE } from "../../../content/hanukkah";
import { c } from "../../../content/hanukkah/strings";

// Floor 3's four texts, as on the author's site. © Almog Ezra: each carries her credit where it
// is read (pages/Floors.tsx).

/** The comic "השמש שנשכח": four numbered panels, each with its scene and who says what. */
export function ComicStrip() {
  return (
    <div className="b5-comic">
      {COMIC.map((p, i) => (
        <div key={p.scene} className="b5-cpanel">
          <div className="b5-cpanel-artwrap">
            <img className="b5-cpanel-art" src={MEDIA.comic[i]} alt={c("f3.panelAlt", { n: i + 1 })} loading="lazy" width={800} height={600} />
            <span className="b5-cpanel-num">{i + 1}</span>
          </div>
          <p className="b5-cpanel-scene">{p.scene}</p>
          <div className="b5-cpanel-bubbles">
            {p.bubbles.map((b) => (
              <p key={b.text} className="b5-bubble">
                <b>{c("f3.speaker", { who: b.who })}</b> {b.text}
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The notice for the neighbourhood Hanukkah evening. */
export function AdCard() {
  return (
    <div className="b5-ad">
      <p className="b5-ad-kicker">{AD.kicker}</p>
      <p className="b5-ad-title">{AD.title}</p>
      <p>{AD.lead}</p>
      <ul className="b5-ad-list">
        {AD.items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="b5-ad-rows">
        {AD.rows.map((r) => (
          <p key={r.k}>
            <b>{r.k}</b> {r.v}
          </p>
        ))}
      </div>
    </div>
  );
}

/** The article "למה חוגגים שמונה ימים?", with its framed side panel after the third paragraph. */
export function ArticleBlock() {
  return (
    <>
      <p>
        <strong>{ARTICLE_TITLE}</strong>
      </p>
      {ARTICLE.slice(0, 3).map((p) => (
        <p key={p}>{p}</p>
      ))}
      <div className="b5-sidepanel">
        <p className="b5-sidepanel-title">{ARTICLE_PANEL.title}</p>
        <p>{ARTICLE_PANEL.text}</p>
      </div>
      {ARTICLE.slice(3).map((p) => (
        <p key={p}>{p}</p>
      ))}
    </>
  );
}

/** The story "הנר השמיני", part by part. */
export function StoryBlock() {
  return (
    <div className="b5-lyrics">
      {STORY.map((p, i) => (
        <div key={p} className="b5-stanza b5-stanza-verse">
          <span className="b5-stanza-label">{c("f3.storyPart", { n: i + 1 })}</span>
          <p>{p}</p>
        </div>
      ))}
    </div>
  );
}

/** All four texts, next to the pass quiz: open above the questions, folded between them. */
export function TextsFold({ open }: { open: boolean }) {
  return (
    <details className="b5-fold" open={open}>
      <summary>{c("f3.textsShow")}</summary>
      <p>
        <strong>{c("f3.text1", { title: COMIC_TITLE })}</strong>
      </p>
      <ComicStrip />
      <p>
        <strong>{c("f3.text2")}</strong>
      </p>
      <AdCard />
      <p>
        <strong>{c("f3.text3", { title: ARTICLE_TITLE })}</strong>
      </p>
      <ArticleBlock />
      <p>
        <strong>{c("f3.text4", { title: STORY_TITLE })}</strong>
      </p>
      <StoryBlock />
    </details>
  );
}
