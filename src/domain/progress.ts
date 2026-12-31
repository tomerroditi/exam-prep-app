// Pure progress rules. Everything is derived from the append-only attempts list, so the same
// functions serve the student's home screen and the teacher dashboard.
import type { Attempt, TopicTally } from "../data/types";
import { isUnfinished } from "./unfinished";

export interface ProgressRules {
  levelCount: number;
  pass: number;
  need: number;
  /** Ids of activities that count toward passing a level. */
  scoredIds: string[];
  /** Passed activities in a level for two stars and for three. One star is `need`. Default: 6 and 9. */
  stars?: [two: number, three: number];
  /**
   * Close an activity at a level when it was already passed at an easier one, as long as enough
   * other activities are left to pass the level. Default: on.
   */
  blockRepeats?: boolean;
  /**
   * The counted activities a level offers, when levels differ (a building's floors each have
   * their own). Default: every one of `scoredIds` at every level.
   */
  levelTasks?: (level: number) => string[];
}

export interface Progress {
  /** best[level][activityId] = highest score. */
  best: Record<string, number>[];
  plays: Record<string, number>[];
  topics: Record<string, TopicTally>;
  lastActiveAt: string | null;
}

export function buildProgress(attempts: Attempt[], rules: ProgressRules): Progress {
  const best = Array.from({ length: rules.levelCount }, () => ({}) as Record<string, number>);
  const plays = Array.from({ length: rules.levelCount }, () => ({}) as Record<string, number>);
  const topics: Record<string, TopicTally> = {};
  let lastActiveAt: string | null = null;
  for (const a of attempts) {
    if (a.level < 0 || a.level >= rules.levelCount) continue;
    if (!lastActiveAt || a.createdAt > lastActiveAt) lastActiveAt = a.createdAt;
    if (isUnfinished(a)) continue;
    best[a.level][a.activityId] = Math.max(best[a.level][a.activityId] ?? 0, a.score);
    plays[a.level][a.activityId] = (plays[a.level][a.activityId] ?? 0) + 1;
    for (const [topic, t] of Object.entries(a.topics)) {
      const sum = (topics[topic] ??= { ok: 0, bad: 0 });
      sum.ok += t.ok;
      sum.bad += t.bad;
    }
  }
  return { best, plays, topics, lastActiveAt };
}

export function passedCount(p: Progress, level: number, rules: ProgressRules): number {
  return rules.scoredIds.filter((id) => (p.best[level][id] ?? 0) >= rules.pass).length;
}

export function isUnlocked(p: Progress, level: number, rules: ProgressRules, unlockAll = false): boolean {
  if (level >= rules.levelCount) return false;
  return unlockAll || level === 0 || passedCount(p, level - 1, rules) >= rules.need;
}

export function starsFor(p: Progress, level: number, rules: ProgressRules): number {
  const n = passedCount(p, level, rules);
  const [two, three] = rules.stars ?? [6, 9];
  return n >= three ? 3 : n >= two ? 2 : n >= rules.need ? 1 : 0;
}
export const starString = (n: number) => "★".repeat(n) + "☆".repeat(3 - n);

/** The earlier level at which this activity was already passed, or -1. */
export function usedBefore(p: Progress, id: string, level: number, rules: ProgressRules): number {
  for (let k = 0; k < level; k++) if ((p.best[k][id] ?? 0) >= rules.pass) return k;
  return -1;
}
export function freeActivities(p: Progress, level: number, rules: ProgressRules): string[] {
  return rules.scoredIds.filter((id) => usedBefore(p, id, level, rules) < 0);
}
/** An activity already passed at an easier level is closed here, to push children to new ones. */
export function isBlocked(p: Progress, id: string, level: number, rules: ProgressRules, unlockAll = false): boolean {
  if (unlockAll || rules.blockRepeats === false || !rules.scoredIds.includes(id)) return false;
  return usedBefore(p, id, level, rules) >= 0 && freeActivities(p, level, rules).length >= rules.need;
}

export function allLevelsPassed(p: Progress, rules: ProgressRules): boolean {
  return p.best.every((_, level) => passedCount(p, level, rules) >= rules.need);
}

const MIN_TOPIC_ANSWERS = 3;
function topicsWhere(p: Progress, test: (ratio: number) => boolean): string[] {
  return Object.entries(p.topics)
    .filter(([, t]) => t.ok + t.bad >= MIN_TOPIC_ANSWERS && test(t.ok / (t.ok + t.bad)))
    .map(([topic]) => topic);
}
export const strongTopics = (p: Progress) => topicsWhere(p, (r) => r >= 0.8);
export const weakTopics = (p: Progress) => topicsWhere(p, (r) => r < 0.6);

export function averageBest(p: Progress): number | null {
  const all = p.best.flatMap((level) => Object.values(level));
  return all.length ? Math.round(all.reduce((x, y) => x + y, 0) / all.length) : null;
}

export type Recommendation =
  | { kind: "start" }
  | { kind: "levelUp"; level: number; weak?: string }
  | { kind: "continue"; level: number; activities: string[]; weak?: string }
  | { kind: "done"; weak?: string };

export function recommend(p: Progress, rules: ProgressRules, unlockAll = false): Recommendation {
  const played = (level: number) => rules.scoredIds.some((id) => p.plays[level][id]);
  const levels = Array.from({ length: rules.levelCount }, (_, i) => rules.levelCount - 1 - i);
  const cur = levels.find((level) => isUnlocked(p, level, rules, unlockAll) && played(level));
  if (cur === undefined) return { kind: "start" };
  const weak = weakTopics(p)[0];
  const last = rules.levelCount - 1;
  const notPassed = (rules.levelTasks?.(cur) ?? rules.scoredIds).filter((id) => (p.best[cur][id] ?? 0) < rules.pass);
  if (passedCount(p, cur, rules) >= rules.need && cur < last && !played(cur + 1)) return { kind: "levelUp", level: cur + 1, weak };
  if (notPassed.length) return { kind: "continue", level: cur, activities: notPassed.slice(0, 2), weak };
  return cur < last ? { kind: "levelUp", level: cur + 1, weak } : { kind: "done", weak };
}
