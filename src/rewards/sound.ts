// Reward sounds, made in the browser with WebAudio: no audio files to download, cache or license,
// and nothing fetched from a third party (docs/adr/0003). Every sound is a few short notes.

export type SoundName = "right" | "wrong" | "streak" | "win" | "fanfare" | "sticker" | "tap";

interface Note {
  /** Hz. */
  f: number;
  /** Seconds after the sound starts. */
  at: number;
  /** Seconds. */
  len: number;
  /** Glide to this frequency over the note. */
  to?: number;
  wave?: OscillatorType;
  /** 0-1, before the master volume. */
  vol?: number;
}

// C major, so everything a child hears in a row sounds like one tune.
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568;

const SOUNDS: Record<SoundName, Note[]> = {
  right: [{ f: E5, at: 0, len: 0.09 }, { f: C6, at: 0.08, len: 0.16 }],
  // Soft and low, never a buzzer: a wrong answer is a step, not a failure.
  wrong: [{ f: 330, at: 0, len: 0.2, to: 262, wave: "sine", vol: 0.5 }],
  streak: [{ f: C5, at: 0, len: 0.08 }, { f: E5, at: 0.07, len: 0.08 }, { f: G5, at: 0.14, len: 0.08 }, { f: C6, at: 0.21, len: 0.22 }],
  win: [{ f: C5, at: 0, len: 0.12 }, { f: E5, at: 0.11, len: 0.12 }, { f: G5, at: 0.22, len: 0.12 }, { f: C6, at: 0.33, len: 0.3 }, { f: E6, at: 0.33, len: 0.3, vol: 0.5 }],
  fanfare: [
    { f: G5, at: 0, len: 0.1 }, { f: G5, at: 0.11, len: 0.1 }, { f: G5, at: 0.22, len: 0.1 }, { f: C6, at: 0.34, len: 0.26 },
    { f: E6, at: 0.62, len: 0.12 }, { f: G6, at: 0.75, len: 0.4 }, { f: C6, at: 0.75, len: 0.4, vol: 0.5 },
  ],
  sticker: [{ f: G5, at: 0, len: 0.07 }, { f: E6, at: 0.08, len: 0.2, wave: "sine" }],
  tap: [{ f: 880, at: 0, len: 0.04, vol: 0.4 }],
};

const MASTER = 0.16;
let audio: AudioContext | null = null;

/**
 * Plays a reward sound. Safe to call anywhere: it does nothing where WebAudio is missing or the
 * browser has not yet seen a tap (browsers only let sound start from one).
 */
export function playSound(name: SoundName): void {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    const start = audio.currentTime + 0.01;
    for (const n of SOUNDS[name]) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const t0 = start + n.at;
      osc.type = n.wave ?? "triangle";
      osc.frequency.setValueAtTime(n.f, t0);
      if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, t0 + n.len);
      // A quick fade in and out: a note that starts or stops at full volume clicks.
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(MASTER * (n.vol ?? 1), t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.len);
      osc.connect(gain).connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + n.len + 0.02);
    }
  } catch {
    // No sound is never an error worth showing a child.
  }
}

/** A short buzz on phones that have one. Milliseconds, or an on/off pattern. */
export function vibrate(pattern: number | number[]): void {
  try {
    // Browsers refuse a buzz before the first tap and log an error for it; do not ask for one.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate?.(pattern);
  } catch {
    // Not supported or not allowed: nothing to do.
  }
}
