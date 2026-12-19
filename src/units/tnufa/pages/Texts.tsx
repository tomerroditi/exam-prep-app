// The four kinds of text of an exam (a comic, a notice, an article, a story), with the author's
// markers: tap a word to colour it. The colours stay only while the bank is open. On an exam page
// one marker bar stays at the top of the screen, and the questions can be marked too.
import { createContext, Fragment, useContext, useState, type ReactNode } from "react";
import { c } from "../../../content/tnufa/strings";
import { useBank } from "../context";
import type { Ad, ComicPanel, Paragraphs } from "../types";

const COLORS = ["orange", "green", "yellow"] as const;

/** The markers: a toggle, the colours and the eraser. `sticky` keeps it open, at the top of the screen. */
export function MarkerBar({ sticky = false }: { sticky?: boolean }) {
  const { tool, setTool } = useBank();
  // The page's bar is always open, so a child sees at once that the words can be marked.
  const [shown, setOpen] = useState(false);
  const open = sticky || shown;
  return (
    <div className={`b5-marker-bar${sticky ? " is-sticky" : ""}`}>
      {sticky ? (
        <span className="tn-marker-label">{c("marker.toggle")}</span>
      ) : (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {c("marker.toggle")} {open ? "▲" : "▼"}
        </button>
      )}
      {open && (
        <>
          {COLORS.map((key) => (
            <button key={key} type="button" aria-pressed={tool === key} className={`b5-mark ${key}`} onClick={() => setTool(key)}>
              {c(`marker.colors.${key}`)}
            </button>
          ))}
          <button type="button" aria-pressed={tool === "erase"} onClick={() => setTool("erase")}>
            {c("marker.erase")}
          </button>
          {sticky && <p className="sub">{c("marker.questions")}</p>}
        </>
      )}
    </div>
  );
}

// Whether the page shows its own marker bar, so a text does not show one of its own.
const PageBar = createContext(false);

/** An exam page's markers: one bar at the top of the screen for its texts and questions. */
export function MarkerPage({ children }: { children: ReactNode }) {
  return (
    <PageBar.Provider value={true}>
      <MarkerBar sticky />
      {children}
    </PageBar.Provider>
  );
}

/** A run of text whose words can be marked. `k` names the run, so each word has a key of its own. */
export function Marked({ text, k }: { text: string; k: string; tool?: string }) {
  const { marks, toggleMark, tool } = useBank();
  return (
    <>
      {text.split(/(\s+)/).map((tok, i) => {
        if (!tok.trim()) return <Fragment key={i}>{tok}</Fragment>;
        const key = `${k}:${i}`;
        return (
          <span key={i} className={`b5-mark ${marks[key] ?? ""}`} onClick={() => toggleMark(key, tool)}>
            {tok}
          </span>
        );
      })}
    </>
  );
}

/** Markers for one text: its own bar, unless the page has one. */
function Markable({ children }: { children: (tool: string) => ReactNode }) {
  const { tool } = useBank();
  const pageBar = useContext(PageBar);
  return (
    <div>
      {!pageBar && <MarkerBar />}
      {children(tool)}
    </div>
  );
}

export function MarkableParagraphs({ id, text }: { id: string; text: Paragraphs }) {
  return (
    <Markable>
      {(tool) => (
        <>
          {text.paragraphs.map((p, i) => (
            <p key={i}>
              <Marked text={p} k={`${id}:${i}`} tool={tool} />
            </p>
          ))}
          {text.panel && (
            <div className="b5-card b5-mini-yellow">
              <p className="b5-cardtitle">{c("exam.panelTitle", { title: text.panel.title })}</p>
              <p>
                <Marked text={text.panel.text} k={`${id}:panel`} tool={tool} />
              </p>
            </div>
          )}
        </>
      )}
    </Markable>
  );
}

export function MarkedComic({ id, panels }: { id: string; panels: ComicPanel[] }) {
  return (
    <Markable>
      {(tool) => (
        <div className="b5-comic">
          {panels.map((p, i) => (
            <div key={i} className="b5-cpanel">
              <div className="b5-cpanel-artwrap">
                <img className="b5-cpanel-art" src={p.img} alt={p.scene} loading="lazy" width={800} height={600} />
                <span className="b5-cpanel-num">{i + 1}</span>
              </div>
              <p className="b5-cpanel-scene">
                <Marked text={p.scene} k={`${id}:${i}:scene`} tool={tool} />
              </p>
              <div className="b5-cpanel-bubbles">
                {p.bubbles.map((b, j) => (
                  <p key={j} className="b5-bubble">
                    <b>{b.who}:</b> <Marked text={b.text} k={`${id}:${i}:b${j}`} tool={tool} />
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Markable>
  );
}

export function MarkableAd({ id, ad }: { id: string; ad: Ad }) {
  return (
    <Markable>
      {(tool) => (
        <div className="b5-poster">
          <div className="b5-poster-band">
            <span className="b5-poster-org">{ad.kicker}</span>
            <p className="b5-poster-title">
              <Marked text={ad.title} k={`${id}:title`} tool={tool} />
            </p>
            <p className="b5-poster-sub">
              <Marked text={ad.sub} k={`${id}:sub`} tool={tool} />
            </p>
          </div>
          <div className="b5-poster-when">
            <div>
              <b>{c("exam.adWhen")}</b>
              <span>
                <Marked text={ad.when} k={`${id}:when`} tool={tool} />
              </span>
            </div>
            <div>
              <b>{c("exam.adWhere")}</b>
              <span>
                <Marked text={ad.where} k={`${id}:where`} tool={tool} />
              </span>
            </div>
          </div>
          <ul className="b5-poster-list">
            {ad.items.map((it, i) => (
              <li key={i}>
                <Marked text={it} k={`${id}:it${i}`} tool={tool} />
              </li>
            ))}
          </ul>
          <div className="b5-poster-box">
            <p className="b5-poster-box-title">{c("exam.adInfo")}</p>
            {ad.rows.map((r, i) => (
              <p key={i} className="b5-poster-row">
                <strong>{r.k}</strong> <Marked text={r.v} k={`${id}:r${i}`} tool={tool} />
              </p>
            ))}
          </div>
          <p className="b5-poster-foot">{ad.foot}</p>
        </div>
      )}
    </Markable>
  );
}

/** A text's coloured band: its number, its kind and its title. */
export function TextBand({ n, kind, title, color }: { n: number; kind: string; title: string; color: string }) {
  return (
    <div className="b5-textband" style={{ background: color }}>
      <span className="b5-textband-n">{n}</span>
      <div>
        <span className="b5-textband-kind">{kind}</span>
        <p className="b5-textband-title">{title}</p>
      </div>
    </div>
  );
}

/** A text behind a button, as the national test keeps its texts in a booklet of their own. */
export function TextToggle({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginBlock: "6px 16px" }}>
      <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? c("exam.close") : `📖 ${label}`}
      </button>
      {open && <div style={{ marginBlockStart: 10 }}>{children}</div>}
    </div>
  );
}

/** The colour of each kind of text's band, as on the author's site. */
export const BAND: Record<string, string> = { comic: "#2E2E52", ad: "#B45309", article: "#2C5F8A", story: "#6B46C1" };
