import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../../app/session";
import { Html } from "../../../components/ui";
import type { Session } from "../../../data";
import { checkAnswer, type Verdict } from "./answerCheck";
import { askedWords, markAsked } from "./askedWords";
import { buildingActivity, useBuilding } from "./context";
import type { RevealItem, Video } from "./types";

/** The building's content strings. */
const useC = () => useBuilding().kit.c;

/** A tab with content, or one that is a link and leads straight to another page. */
type Tab = { label: ReactNode; content: ReactNode } | { label: ReactNode; to: string };

/** A tab row: the floor's steps, or the parts of one step. Only the open tab's content is shown. */
export function Tabs({ tabs, steps }: { tabs: Tab[]; steps?: boolean }) {
  const [open, setOpen] = useState(0);
  const pages = tabs.filter((tab) => "content" in tab);
  const links = tabs.filter((tab) => "to" in tab);
  return (
    <>
      <div className={`tabs start ${steps ? "b5-steps" : ""}`}>
        <div role="tablist" style={{ display: "contents" }}>
          {pages.map((tab, i) => (
            <button key={i} type="button" role="tab" aria-selected={open === i} className={`btn ${open === i ? "sel" : ""}`} onClick={() => setOpen(i)}>
              {tab.label}
            </button>
          ))}
        </div>
        {links.map((tab) => (
          <Link key={tab.to} className="btn" to={tab.to}>
            {tab.label}
          </Link>
        ))}
      </div>
      {/* Keyed by the open tab, so a step's own sub-tabs start on their first tab instead of keeping another step's choice. */}
      <div role="tabpanel" key={open}>
        {pages[open].content}
      </div>
    </>
  );
}

/** A step's tab label: "שלב 2" over its name. */
export function StepLabel({ n, name }: { n: number; name: string }) {
  const c = useC();
  return (
    <>
      <small>{c("steps.label", { n })}</small> <b>{name}</b>
    </>
  );
}

/** A card inside a step, with its heading. */
export function Panel({ title, children, tint }: { title?: ReactNode; children: ReactNode; tint?: string }) {
  return (
    <section className={`card b5-panel ${tint ? `b5-tint-${tint}` : ""}`}>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}

/** A note in the author's two tones: "note" when it went well, "warning" when not yet. */
export function Note({ title, children, tone = "note" }: { title: ReactNode; children?: ReactNode; tone?: "note" | "warning" }) {
  return (
    <div className={`feedback ${tone === "note" ? "ok" : "no"}`} role="status">
      <b>{title}</b>
      {children && <div>{children}</div>}
    </div>
  );
}

/**
 * A question answered in the child's own words. The app checks it on the screen and the child may
 * try again; the sample answer shows once it is right, or when they ask for it. What they type is
 * never saved or sent.
 */
export function Reveal({ item }: { item: RevealItem }) {
  const c = useC();
  const [mine, setMine] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [open, setOpen] = useState(false);
  const check = () => {
    const v = item.check ? checkAnswer(mine, item.check) : "open";
    setVerdict(v);
    setOpen(v === "right" || v === "open");
  };
  return (
    <div className="b5-reveal">
      <p>
        <b>{item.q}</b>
      </p>
      {open ? (
        <>
          <p className="sub">
            <b>{c("check.youWrote")}</b> <span dir="auto">{mine}</span>
          </p>
          {verdict === "right" && <Note title={c("check.written.right")} />}
          <Note title={c("check.sample")}>{item.a}</Note>
          {verdict !== "right" && <p className="sub">{c("check.compareNote")}</p>}
        </>
      ) : (
        <>
          <label className="field">
            <span className="sr-only">{c("check.yourAnswer")}</span>
            <textarea
              className="text"
              dir="auto"
              placeholder={c("check.yourAnswer")}
              value={mine}
              onChange={(e) => {
                setMine(e.target.value);
                setVerdict(null);
              }}
            />
          </label>
          {verdict && (
            <Note title={c(`check.written.${verdict}`)} tone="warning">
              {c(`check.written.${verdict}Body`)}
            </Note>
          )}
          <div className="footer">
            <button type="button" className="btn primary" disabled={!mine.trim() || verdict !== null} onClick={check}>
              {c(item.check ? "check.written.check" : "check.compare")}
            </button>
            {verdict && (
              <button type="button" className="btn" onClick={() => setOpen(true)}>
                {c("check.written.show")}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** A passage with questions about words in it: the words asked about stand out in the text. */
export function AskedPassage({ text, questions }: { text: string; questions: RevealItem[] }) {
  return (
    <blockquote className="b5-quote">
      {markAsked(text, askedWords(questions.map((r) => r.q))).map((p, i) => (p.asked ? <mark key={i} className="b5-asked">{p.text}</mark> : p.text))}
    </blockquote>
  );
}

/** Another unit's address beside this building's: also inside a teacher's preview, which has its own addresses. */
export const siblingUnit = (base: string, unitId: string) => base.replace(/[^/]+$/, unitId);

/** A hint the child can open: "show me an answer". */
export function HintReveal({ item }: { item: RevealItem }) {
  const c = useC();
  const [open, setOpen] = useState(false);
  return (
    <div className="b5-reveal">
      <p>{item.q}</p>
      {open ? (
        <Note title={c("check.answer")}>{item.a}</Note>
      ) : (
        <button type="button" className="btn small" onClick={() => setOpen(true)}>
          {c("check.reveal")}
        </button>
      )}
    </div>
  );
}

/**
 * A video as a big button that opens it in a new window, as the author's design asks: nothing
 * external is embedded in the page. It opens on youtube-nocookie.com, never youtube.com
 * (`.claude/rules/children-and-privacy.md`). No `noreferrer`: YouTube refuses to play without the
 * site's address (error 153), and the browser sends the address of the site only, never the page.
 */
export function VideoButton({ video }: { video: Video }) {
  return (
    <p className="b5-big">
      <a className="btn primary" href={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}`} target="_blank" rel="noopener">
        {video.emoji} {video.label}
      </a>
    </p>
  );
}

/**
 * A song on YouTube, played in the page above its words so the child can follow along. Nothing is
 * asked of YouTube until the child taps, and then only of youtube-nocookie.com.
 */
export function SongPlayer({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  if (!playing)
    return (
      <p className="b5-big">
        <button type="button" className="btn primary" onClick={() => setPlaying(true)}>
          {video.emoji} {video.label}
        </button>
      </p>
    );
  return (
    <div className="b5-song">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&playsinline=1&rel=0`}
        title={video.label}
        allow="autoplay; encrypted-media; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

/**
 * One of the author's own short videos, played in the page. The cover shows until the child taps
 * it; only then does the video download (`preload="none"`), so a floor costs nothing until it is
 * watched. `playsInline` keeps iPhones from jumping to full screen.
 */
export function VideoCard({ title, src, poster, length, playLabel, credit }: { title: string; src: string; poster: string; length: string; playLabel: string; credit: string }) {
  const [playing, setPlaying] = useState(false);
  const play = () => setPlaying(true);
  return (
    <figure className="b5-video">
      <div className="b5-video-frame">
        {playing ? (
          <video src={src} poster={poster} controls autoPlay playsInline preload="none" />
        ) : (
          // The author's title card. Tapping it plays too; the button under it says so in words.
          <button type="button" className="b5-video-cover" onClick={play} tabIndex={-1} aria-hidden="true">
            <img src={poster} alt="" />
          </button>
        )}
      </div>
      <figcaption>
        <b>{title}</b>
        {!playing && (
          <button type="button" className="b5-video-play" onClick={play}>
            <span className="b5-video-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            {playLabel}
            <span className="b5-video-time">{length}</span>
          </button>
        )}
        <small>{credit}</small>
      </figcaption>
    </figure>
  );
}

/** The song, verse by verse. `beside` the questions it starts straight with the words. */
export function Lyrics({ beside }: { beside?: boolean }) {
  const lyrics = useBuilding().lyrics;
  if (!lyrics) return null;
  return (
    <div className="b5-lyrics">
      {!beside && <p className="b5-stanza-explainer">💡 {lyrics.explainer}</p>}
      {lyrics.stanzas.map((s, i) => (
        <div key={i} className={`b5-stanza ${s.kind}`}>
          <span className="b5-stanza-label">
            {s.kind === "chorus" ? "🎵" : "🎶"} {s.label}
          </span>
          {s.lines.map((line, k) => (
            <p key={k}>{line}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The song in a fold, next to the questions about it. */
export function LyricsFold() {
  const c = useC();
  return (
    <details className="b5-fold">
      <summary>{c("lyrics.show")}</summary>
      <Lyrics />
    </details>
  );
}

/**
 * Texts to keep in sight while answering: a bar of buttons that stays at the top of the screen, and
 * the chosen text under it, scrolling on its own while the questions scroll below.
 */
export function SideTexts({ texts }: { texts: { label: string; content: ReactNode }[] }) {
  const c = useC();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="side-texts">
      <div className="side-texts-bar">
        {texts.map((text, i) => (
          <button key={i} type="button" className={`btn small ${open === i ? "sel" : ""}`} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            {open === i ? c("lyrics.hide", { label: text.label }) : text.label}
          </button>
        ))}
      </div>
      {open !== null && (
        // Focusable, so the text can be scrolled from the keyboard.
        <div key={open} className="side-texts-body" role="region" aria-label={texts[open].label} tabIndex={0}>
          {texts[open].content}
        </div>
      )}
    </div>
  );
}

/** A task the child plays for a saved score: opens the kit's play screen, shows the best so far. */
export function TaskCard({ id, session, base }: { id: string; session: Session; base: string }) {
  const def = useBuilding();
  const c = def.kit.c;
  const RULES = def.kit.rules;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { progress } = useMyProgress(session, def.kit.id, RULES);
  const a = buildingActivity(def, id);
  const best = progress.best[a.floor][a.id];
  const done = best !== undefined && best >= RULES.pass;
  return (
    <button
      type="button"
      className={`act ${a.wide ? "wide" : ""} ${done ? "donecard" : ""}`}
      style={{ ["--c" as string]: a.color, ["--bg" as string]: a.bg }}
      onClick={() => void navigate(`${base}/play/${a.id}/${a.floor}`)}
    >
      {best !== undefined && (
        <span className="score" style={{ color: done ? "var(--ok)" : "var(--bad)" }}>
          {done ? "✓ " : ""}
          {best}%
        </span>
      )}
      <span className="ic" aria-hidden="true">
        {a.icon}
      </span>
      <h3>{c(`acts.${a.id}.n`)}</h3>
      <p>{c(`acts.${a.id}.p`)}</p>
      {best !== undefined && (
        <span className="note" style={{ color: done ? "var(--ok)" : "var(--bad)" }}>
          {done ? t("home.doneNote") : t("home.retryNote", { pass: RULES.pass })}
        </span>
      )}
    </button>
  );
}

/** The author's presentation, one slide at a time, with buttons to page through it. */
export function Slideshow({ slides, after }: { slides: string[]; after?: ReactNode }) {
  const c = useC();
  const [i, setI] = useState(0);
  const last = slides.length - 1;
  return (
    <div className="b5-slides">
      <Html className="b5-slidebox" html={slides[i]} />
      {slides[i].includes("b5-sans") && <p className="sub">{c("slides.tap")}</p>}
      {i === last && after}
      <div className="b5-slidenav">
        <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>
          {c("slides.prev")}
        </button>
        <span className="sub" aria-live="polite">
          {c("slides.n", { n: i + 1, total: slides.length })}
        </span>
        <button type="button" className="btn primary" disabled={i === last} onClick={() => setI(i + 1)}>
          {c("slides.next")}
        </button>
      </div>
    </div>
  );
}

/** A printable of the unit, opened in a new tab from the app's own files. */
export function PrintLink({ href, children, primary }: { href: string; children: ReactNode; primary?: boolean }) {
  return (
    <a className={`btn ${primary ? "primary" : ""}`} href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

/** A list of things to tick off. The ticks stay on this screen only. */
export function Checklist({ items }: { items: string[] }) {
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  return (
    <ul className="b5-checklist">
      {items.map((item, i) => (
        <li key={i}>
          <label>
            <input
              type="checkbox"
              checked={ticked.has(i)}
              onChange={() =>
                setTicked((old) => {
                  const next = new Set(old);
                  if (!next.delete(i)) next.add(i);
                  return next;
                })
              }
            />{" "}
            {item}
          </label>
        </li>
      ))}
    </ul>
  );
}
