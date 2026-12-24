import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Mascot, type Mood } from "./Mascot";
import { useRewards } from "./RewardsProvider";
import type { SoundName } from "./sound";

/** What an activity tells the celebration layer. `target` is what the child tapped, if anything. */
export interface PlayFx {
  /** `sound` replaces the usual right-answer sound, as a found pair in the memory game does. */
  right: (target?: Element | null, sound?: SoundName) => void;
  wrong: (target?: Element | null) => void;
}

// Outside a provider (a unit rendered without the layer) answers are simply not celebrated.
const PlayFxContext = createContext<PlayFx>({ right: () => {}, wrong: () => {} });
export const usePlayFx = () => useContext(PlayFxContext);

interface Particle {
  dx: number;
  dy: number;
  turn: number;
  size: number;
  color: string;
  delay: number;
}
interface Burst {
  id: number;
  x: number;
  y: number;
  particles: Particle[];
}

const COLORS = ["#ffd34d", "#ff7aa2", "#7b61ff", "#2fb35a", "#6cc4f0", "#ffa66b"];
// A streak of right answers gets a bigger burst at these counts, then every fourth one.
const isMilestone = (n: number) => n === 3 || n === 5 || (n >= 8 && n % 4 === 0);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function makeParticles(count: number, reach: number): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const distance = reach * (0.55 + Math.random() * 0.45);
    return {
      dx: Math.cos(angle) * distance,
      // Stars fly up more than down: it reads as a pop, not a spill.
      dy: Math.sin(angle) * distance - reach * 0.25,
      turn: Math.round(Math.random() * 360 - 180),
      size: 14 + Math.round(Math.random() * 14),
      color: COLORS[i % COLORS.length],
      delay: Math.random() * 0.06,
    };
  });
}

/**
 * The celebration layer around one round of an activity: stars burst from a right answer, a
 * streak counter grows, and the mascot reacts from its corner. A wrong answer only resets the
 * streak quietly: no lives, no penalties (docs/adr/0003).
 */
export function PlayFxProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { cue } = useRewards();
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [streak, setStreak] = useState(0);
  const [mascot, setMascot] = useState<{ mood: Mood; line: string }>(() => ({ mood: "idle", line: t("mascot.start") }));
  const streakRef = useRef(0);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);
  const calm = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      clearTimeout(calm.current);
    },
    [],
  );

  const react = useCallback((mood: Mood, line: string) => {
    setMascot({ mood, line });
    clearTimeout(calm.current);
    calm.current = window.setTimeout(() => setMascot((m) => ({ ...m, mood: "idle" })), 1800);
  }, []);

  const right = useCallback(
    (target?: Element | null, sound?: SoundName) => {
      const n = ++streakRef.current;
      setStreak(n);
      const big = isMilestone(n);
      cue(sound ?? (big ? "streak" : "right"), big ? [25, 40, 25] : 20);
      const rect = target?.getBoundingClientRect();
      const burst: Burst = {
        id: nextId.current++,
        x: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
        y: rect ? rect.top + rect.height / 2 : window.innerHeight * 0.4,
        particles: makeParticles(big ? Math.min(30, 12 + n * 2) : 8, big ? 150 : 90),
      };
      setBursts((list) => [...list, burst]);
      timers.current.push(window.setTimeout(() => setBursts((list) => list.filter((b) => b.id !== burst.id)), 1000));
      // The pill beside the mascot carries the count; the mascot only cheers.
      react(big ? "cheering" : "happy", pick(t(big ? "mascot.streak" : "mascot.right", { returnObjects: true }) as string[]));
    },
    [cue, react, t],
  );

  const wrong = useCallback(() => {
    streakRef.current = 0;
    setStreak(0);
    cue("wrong", 40);
    react("encouraging", pick(t("mascot.wrong", { returnObjects: true }) as string[]));
  }, [cue, react, t]);

  const value = useMemo(() => ({ right, wrong }), [right, wrong]);

  return (
    <PlayFxContext.Provider value={value}>
      {children}
      {/* Decoration only: the activity's own feedback is what a screen reader hears. */}
      <div className="fx-layer" aria-hidden="true">
        {bursts.map((b) => (
          <div key={b.id} className="burst" style={{ insetInlineStart: b.x, insetBlockStart: b.y }}>
            {b.particles.map((p, i) => (
              <span key={i} style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--turn": `${p.turn}deg`, fontSize: p.size, color: p.color, animationDelay: `${p.delay}s` } as CSSProperties}>
                ★
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="play-buddy" aria-hidden="true">
        <Mascot mood={mascot.mood} size={64} say={mascot.line} />
        {streak >= 2 && (
          <span key={streak} className={`streak ${isMilestone(streak) ? "big" : ""}`}>
            {t("mascot.streakPill", { count: streak })}
          </span>
        )}
      </div>
    </PlayFxContext.Provider>
  );
}
