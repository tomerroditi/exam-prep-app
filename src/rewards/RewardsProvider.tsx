import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { playSound, unlockSound, vibrate, type SoundName } from "./sound";

// A device preference, like the UI language: it says nothing about who is signed in, so it may
// stay on a shared classroom device.
const MUTE_KEY = "exam-prep:muted";

interface Rewards {
  /** The class's Sound switch. Off: no sound, no vibration, and no mute button to turn them on. */
  allowed: boolean;
  /** This device's own mute button. Meaningful only while `allowed`. */
  muted: boolean;
  toggleMute: () => void;
  /** Plays a sound and, on phones, a short buzz. Does nothing when off or muted. */
  cue: (sound: SoundName, buzz?: number | number[]) => void;
}

// Outside a provider (teacher pages, a teacher trying a game) rewards are silent.
const silent: Rewards = { allowed: false, muted: true, toggleMute: () => {}, cue: () => {} };
const RewardsContext = createContext<Rewards>(silent);

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Gives student pages their sounds. `allowed` is the class's Sound switch, set by the teacher. */
export function RewardsProvider({ allowed, children }: { allowed: boolean; children: ReactNode }) {
  const [muted, setMuted] = useState(readMuted);
  const toggleMute = useCallback(() => {
    setMuted((was) => {
      try {
        localStorage.setItem(MUTE_KEY, was ? "0" : "1");
      } catch {
        // Storage unavailable: the choice lasts until the page reloads.
      }
      return !was;
    });
  }, []);
  const on = allowed && !muted;
  const cue = useCallback(
    (sound: SoundName, buzz?: number | number[]) => {
      if (!on) return;
      playSound(sound);
      if (buzz) vibrate(buzz);
    },
    [on],
  );
  // Every tap lets sound start (and wakes audio an iPhone paused, after a call or a lock), so a
  // sound that comes a moment after the tap still plays.
  useEffect(() => {
    if (!on) return;
    const events = ["pointerdown", "touchend", "keydown"] as const;
    for (const e of events) document.addEventListener(e, unlockSound, { capture: true, passive: true });
    return () => {
      for (const e of events) document.removeEventListener(e, unlockSound, { capture: true });
    };
  }, [on]);
  const value = useMemo(() => ({ allowed, muted, toggleMute, cue }), [allowed, muted, toggleMute, cue]);
  return <RewardsContext.Provider value={value}>{children}</RewardsContext.Provider>;
}

export const useRewards = () => useContext(RewardsContext);
