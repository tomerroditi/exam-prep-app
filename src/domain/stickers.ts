// The sticker album. A sticker is earned by what a child has done in a unit, and that is read
// from their attempts like everything else: nothing is stored to reward a child (docs/adr/0003).
// Every sticker compares a child only with themself.
import { allLevelsPassed, passedCount, type Progress, type ProgressRules } from "./progress";

export type StickerKind = "first" | "pass" | "perfect" | "explorer" | "rounds" | "tryAgain" | "level" | "allTasks" | "unit";

export interface Sticker {
  /** Unique inside a unit's album. */
  id: string;
  kind: StickerKind;
  icon: string;
  /** For a level sticker: which level it is for. */
  level?: number;
}

const LEVEL_ICONS = ["🥉", "🥈", "🥇"];
const EXPLORER_ACTIVITIES = 5;
const MANY_ROUNDS = 10;
const TRY_AGAIN_PLAYS = 3;

/**
 * The slots in a unit's album, in the order a child is likely to fill them. A unit with one
 * level has no level stickers and no "every task at one level": both would be the unit's trophy
 * under another name.
 */
export function albumFor(rules: ProgressRules): Sticker[] {
  const leveled = rules.levelCount > 1;
  return [
    { id: "first", kind: "first", icon: "👣" },
    { id: "pass", kind: "pass", icon: "🎯" },
    { id: "tryAgain", kind: "tryAgain", icon: "💪" },
    { id: "explorer", kind: "explorer", icon: "🧭" },
    { id: "perfect", kind: "perfect", icon: "💯" },
    { id: "rounds", kind: "rounds", icon: "🚀" },
    ...(leveled ? Array.from({ length: rules.levelCount }, (_, level): Sticker => ({ id: `level-${level}`, kind: "level", icon: LEVEL_ICONS[level] ?? "🏅", level })) : []),
    ...(leveled ? [{ id: "allTasks", kind: "allTasks", icon: "🌟" } as Sticker] : []),
    { id: "unit", kind: "unit", icon: "🏆" },
  ];
}

/** The ids of the stickers this progress has earned. */
export function earnedStickers(p: Progress, rules: ProgressRules): Set<string> {
  const earned = new Set<string>();
  const playCounts = p.plays.flatMap((level) => Object.values(level));
  const rounds = playCounts.reduce((a, b) => a + b, 0);
  const bests = p.best.flatMap((level) => Object.values(level));
  const played = new Set(p.plays.flatMap((level) => Object.keys(level)));
  const levels = Array.from({ length: rules.levelCount }, (_, level) => level);

  if (rounds > 0) earned.add("first");
  if (levels.some((level) => passedCount(p, level, rules) > 0)) earned.add("pass");
  if (playCounts.some((n) => n >= TRY_AGAIN_PLAYS)) earned.add("tryAgain");
  if (played.size >= EXPLORER_ACTIVITIES) earned.add("explorer");
  if (bests.some((score) => score >= 100)) earned.add("perfect");
  if (rounds >= MANY_ROUNDS) earned.add("rounds");
  if (rules.levelCount > 1) {
    for (const level of levels) if (passedCount(p, level, rules) >= rules.need) earned.add(`level-${level}`);
    if (rules.scoredIds.length > 0 && levels.some((level) => passedCount(p, level, rules) === rules.scoredIds.length)) earned.add("allTasks");
  }
  if (allLevelsPassed(p, rules)) earned.add("unit");
  return earned;
}

/** Progress as it will be once this round is saved: used to see what a round has just earned. */
export function withRound(p: Progress, round: { activityId: string; level: number; score: number }): Progress {
  const bump = (list: Record<string, number>[], next: (old: number | undefined) => number) => list.map((entry, level) => (level === round.level ? { ...entry, [round.activityId]: next(entry[round.activityId]) } : entry));
  return { ...p, best: bump(p.best, (old) => Math.max(old ?? 0, round.score)), plays: bump(p.plays, (old) => (old ?? 0) + 1) };
}

/** The stickers a round has just earned, in album order. */
export function newStickers(before: Progress, after: Progress, rules: ProgressRules): Sticker[] {
  const had = earnedStickers(before, rules);
  const has = earnedStickers(after, rules);
  return albumFor(rules).filter((s) => has.has(s.id) && !had.has(s.id));
}
