// Reward sounds, made in the browser with WebAudio: no audio files to download, cache or license,
// and nothing fetched from a third party (docs/adr/0003). Every sound is a few short notes.

export type SoundName = "right" | "wrong" | "streak" | "win" | "fanfare" | "sticker" | "tap" | "pair" | "door";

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

// A magic door, the author's choice: the handle clicks softly, then bells climb as it swings open.
const DOOR: Note[] = [
  { f: 1500, at: 0, len: 0.035, to: 500, wave: "square", vol: 0.25 },
  { f: 900, at: 0.07, len: 0.04, to: 260, wave: "square", vol: 0.25 },
  ...[C5, E5, G5, C6, E6, G6].map((f, i): Note => ({ f, at: 0.12 + i * 0.075, len: 0.35, wave: "sine", vol: 0.85 })),
];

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
  door: DOOR,
  tap: [{ f: 880, at: 0, len: 0.04, vol: 0.4 }],
  // A pair found in the memory game: two bright notes, one for each card, and a sparkle above
  // them, so it is told apart from an ordinary right answer.
  pair: [{ f: G5, at: 0, len: 0.09 }, { f: G5, at: 0.1, len: 0.09 }, { f: E6, at: 0.2, len: 0.26, wave: "sine" }, { f: C6, at: 0.2, len: 0.26, vol: 0.5 }],
};

// Loud enough to hear over a classroom from a phone's speaker; a wrong answer stays softer (its `vol`).
const MASTER = 0.32;
let audio: AudioContext | null = null;
let unlocked = false;
// The audio may have been taken from the page since it last played: see `watch`.
let stale = false;
let watching = false;
/** The audio clock at the last tap, to notice audio that says it runs but stands still. */
let lastTap: { clock: number; at: number } | null = null;

/**
 * An iPhone takes the sound away when a video plays, a song plays in a frame or a new tab, or the
 * page goes to the background. Afterwards the old audio often stays silent, sometimes while
 * claiming to run. So after any of these the next tap starts with new audio.
 */
function watch(): void {
  if (watching || typeof document === "undefined") return;
  watching = true;
  const mark = () => {
    stale = true;
  };
  document.addEventListener("visibilitychange", () => document.hidden && mark());
  window.addEventListener("blur", mark);
  // Media events do not bubble, but they can be caught on the way down.
  for (const e of ["play", "pause", "ended"]) document.addEventListener(e, mark, true);
}

/** Lets go of audio that can no longer be trusted to sound. The next use makes a new one. */
function dropDeadAudio(): void {
  if (!audio) return;
  const now = performance.now();
  const stuck = audio.state === "running" && lastTap !== null && now - lastTap.at > 400 && audio.currentTime === lastTap.clock;
  // "interrupted" is an iPhone's own state, which the type does not know.
  const dead = (audio.state as string) === "interrupted" || audio.state === "closed";
  if (stale || stuck || dead) {
    void audio.close().catch(() => {});
    audio = null;
    unlocked = false;
    lastTap = null;
  } else if (lastTap === null || now - lastTap.at > 400) lastTap = { clock: audio.currentTime, at: now };
  stale = false;
}

/** The page's one audio context, made on first use. */
function context(): AudioContext {
  if (!audio) {
    // On iPhones a web page's sound follows the ring switch, so a phone on silent plays nothing.
    // Saying the page plays media lets the sounds through; the class switch and the mute button
    // still silence them (docs/adr/0003).
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    audio = new AudioContext();
    watch();
  }
  return audio;
}

/**
 * Lets sound start. Call it from a tap: browsers, iPhones above all, keep audio suspended until a
 * page plays something inside one, and a reward sound often comes a moment after the tap.
 */
export function unlockSound(): void {
  try {
    dropDeadAudio();
    const ctx = context();
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    if (unlocked) return;
    const silence = ctx.createBufferSource();
    silence.buffer = ctx.createBuffer(1, 1, 22050);
    silence.connect(ctx.destination);
    silence.start(0);
    unlocked = true;
  } catch {
    // No sound is never an error worth showing a child.
  }
}

function schedule(ctx: AudioContext, name: SoundName): void {
  const start = ctx.currentTime + 0.01;
  for (const n of SOUNDS[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = start + n.at;
    osc.type = n.wave ?? "triangle";
    osc.frequency.setValueAtTime(n.f, t0);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, t0 + n.len);
    // A quick fade in and out: a note that starts or stops at full volume clicks.
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(MASTER * (n.vol ?? 1), t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.len);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + n.len + 0.02);
  }
}

/**
 * Plays a reward sound. Safe to call anywhere: it does nothing where WebAudio is missing. Audio
 * that is still suspended is resumed first and the sound plays once it runs, so the notes are
 * not scheduled on a stopped clock and lost.
 */
export function playSound(name: SoundName): void {
  try {
    const ctx = context();
    if (ctx.state === "running") schedule(ctx, name);
    else
      void ctx
        .resume()
        .then(() => schedule(ctx, name))
        .catch(() => {});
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
