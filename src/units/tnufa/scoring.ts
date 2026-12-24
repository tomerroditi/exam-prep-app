// How the author's exams score an answer, as on her site. Pure: no React, no strings.
import type { FillItem, Item, OpenItem, OrderItem, TableItem } from "./types";

/** A typed answer without vowel points and punctuation, for comparing. */
export function norm(s: string): string {
  return s
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[.,:;!?"'״׳()[\]\-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Whether an open answer names a key point: one of its phrases, also after a prefix letter (ה, ב, ל…). */
export function pointFound(answer: string, point: OpenItem["points"][number]): boolean {
  const a = norm(answer);
  if (!a) return false;
  return point.any.some((phrase) => {
    const p = norm(phrase);
    if (!p) return false;
    return a.includes(p) || ["ה", "ב", "ל", "מ", "ו", "ש", "כ"].some((pre) => a.includes(pre + p));
  });
}

/** Points by the rubric for the share of the answer that is right: all, two thirds, some, none. */
export function rubricScore(rubric: number[], ratio: number): number {
  if (ratio >= 1) return rubric[0];
  if (ratio >= 0.66) return rubric[1];
  if (ratio > 0) return rubric[2];
  return rubric[3] ?? 0;
}

/** An open answer is checked once it is at least a sentence long. */
export const OPEN_MIN = 12;

export function scoreOpen(item: OpenItem, text: string) {
  const found = item.points.filter((p) => pointFound(text, p));
  return { earned: rubricScore(item.rubric, found.length / item.points.length), found: found.length, missing: item.points.length - found.length };
}

export const fillOk = (item: FillItem, i: number, value: string) => item.answers[i].some((a) => norm(value) === norm(a) || norm(value).includes(norm(a)));
export const fillGood = (item: FillItem, values: string[]) => item.answers.filter((_, i) => fillOk(item, i, values[i] ?? "")).length;
export const tableGood = (item: TableItem, values: string[]) => item.rows.filter((_, i) => values[i] === item.answers[i]).length;
export const orderGood = (item: OrderItem, places: number[]) => item.items.filter((_, i) => places[i] === item.order[i]).length;

/** A multi-choice answer: all points when exact; half on the last try when it is right but short. */
export function scoreMulti(correct: number[], picked: number[], worth: number, last: boolean): number | undefined {
  const exact = picked.length === correct.length && correct.every((c) => picked.includes(c));
  if (exact) return worth;
  if (!last) return undefined;
  return picked.length > 0 && picked.every((p) => correct.includes(p)) ? worth / 2 : 0;
}

/** An exam's totals: all points, those of marked answers (one or more choices) and of written ones. */
export function totals(items: Item[], pts: Record<string, number>) {
  const total = items.reduce((s, i) => s + (pts[i.n] ?? 0), 0);
  const marked = items.filter((i) => i.kind === "mc" || i.kind === "multi").reduce((s, i) => s + (pts[i.n] ?? 0), 0);
  return { total, marked, written: Math.round((total - marked) * 2) / 2, answered: items.filter((i) => pts[i.n] !== undefined).length };
}

/**
 * A fixed mixed order for showing `n` options. On the author's site the right answer was almost
 * always the first option; the app shows the same options in a mixed order that is the same on
 * every visit. `seed` is the question's own key.
 */
export function mixedOrder(n: number, seed: string): number[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
