import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Mascot, type Mood } from "./Mascot";
import { useRewards } from "./RewardsProvider";
import type { SoundName } from "./sound";

const COLORS = ["#ffd34d", "#ff7aa2", "#7b61ff", "#2fb35a", "#6cc4f0", "#ffa66b"];
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Paper confetti falling once over the whole screen. Decoration only. */
export function Confetti({ pieces = 70 }: { pieces?: number }) {
  const [gone, setGone] = useState(false);
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        x: Math.random() * 100,
        delay: Math.random() * 0.9,
        fall: 2.2 + Math.random() * 1.6,
        drift: Math.round(Math.random() * 160 - 80),
        turn: Math.round(Math.random() * 720 - 360),
        w: 7 + Math.round(Math.random() * 6),
        color: COLORS[i % COLORS.length],
        round: i % 4 === 0,
      })),
    [pieces],
  );
  useEffect(() => {
    const id = window.setTimeout(() => setGone(true), 4800);
    return () => clearTimeout(id);
  }, []);
  if (gone || reducedMotion()) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          style={
            {
              insetInlineStart: `${b.x}%`,
              inlineSize: b.w,
              blockSize: b.round ? b.w : b.w * 1.6,
              borderRadius: b.round ? "50%" : 2,
              background: b.color,
              animationDuration: `${b.fall}s`,
              animationDelay: `${b.delay}s`,
              "--drift": `${b.drift}px`,
              "--turn": `${b.turn}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** A number that counts up from zero to its value, once. */
export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [shown, setShown] = useState(() => (reducedMotion() ? to : 0));
  useEffect(() => {
    if (reducedMotion()) return setShown(to);
    const started = performance.now();
    const length = 500 + to * 9;
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - started) / length);
      // Ease out: fast at first, slowing as it lands on the score.
      setShown(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return (
    <>
      {/* The final value is what is announced; the counting is for the eyes. */}
      <span aria-hidden="true">
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {to}
        {suffix}
      </span>
    </>
  );
}

/** Plays one sound when the screen it is on first appears. */
export function useCueOnce(sound: SoundName | null, buzz?: number | number[]) {
  const { cue } = useRewards();
  const played = useRef(false);
  useEffect(() => {
    if (!sound || played.current) return;
    played.current = true;
    cue(sound, buzz);
  }, [sound, buzz, cue]);
}

/**
 * A full-screen moment for the big steps: a level opening, a unit finished. The mascot cheers,
 * confetti falls, and one button carries on.
 */
export function BigMoment({ title, children, onClose }: { title: string; children?: ReactNode; onClose: () => void }) {
  const { t } = useTranslation();
  const button = useRef<HTMLButtonElement>(null);
  useCueOnce("fanfare", [30, 50, 30, 50, 60]);
  useEffect(() => {
    button.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="moment" role="dialog" aria-modal="true" aria-labelledby="moment-title">
      <Confetti pieces={110} />
      <div className="moment-card">
        <Mascot mood="cheering" size={150} />
        <h2 id="moment-title">{title}</h2>
        {children && <p>{children}</p>}
        <button ref={button} type="button" className="btn primary" onClick={onClose}>
          {t("moments.continue")}
        </button>
      </div>
    </div>
  );
}

/**
 * The top of a result screen: the mascot leads, with confetti and a sound when the round passed
 * and a line of its own for a new personal best.
 */
export function ResultCheer({ score, pass, newBest, quiet = false, children }: { score: number; pass: number; newBest: boolean; quiet?: boolean; children?: ReactNode }) {
  const { t } = useTranslation();
  // A big moment on top already has its own fanfare and confetti: two at once is noise.
  const [silent] = useState(quiet);
  const passed = score >= pass;
  const grade = score >= 90 ? "great" : passed ? "pass" : score >= 50 ? "close" : "low";
  const mood: Mood = score >= 90 ? "cheering" : passed ? "happy" : "encouraging";
  useCueOnce(silent ? null : passed ? "win" : "tap", passed ? [30, 40, 60] : undefined);
  return (
    <div className="result-cheer">
      {passed && !silent && <Confetti pieces={score >= 90 ? 90 : 50} />}
      <Mascot className="stack" mood={mood} size={112} say={t(`mascot.result.${grade}`)} />
      {newBest && <div className="best-line">{t("mascot.newBest")}</div>}
      {children}
    </div>
  );
}
