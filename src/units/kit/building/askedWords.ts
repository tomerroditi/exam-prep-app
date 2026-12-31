/** The words a set of questions asks about: whatever stands between ״ ״ in them. */
export const askedWords = (questions: string[]): string[] => questions.flatMap((q) => [...q.matchAll(/״([^״]+)״/g)].map((m) => m[1]));

export interface PassagePart {
  text: string;
  asked: boolean;
}

/** Cuts a passage so each asked word stands alone, the first time it appears as a whole word (also after ו). */
export function markAsked(passage: string, words: string[]): PassagePart[] {
  const spots = words
    .map((word) => {
      const m = new RegExp(`(^|[^א-ת])(ו?)${word}(?![א-ת])`).exec(passage);
      return m ? { from: m.index + m[1].length, to: m.index + m[0].length } : null;
    })
    .filter((s) => s !== null)
    .sort((a, b) => a.from - b.from);
  const parts: PassagePart[] = [];
  let at = 0;
  for (const { from, to } of spots) {
    if (from < at) continue;
    if (from > at) parts.push({ text: passage.slice(at, from), asked: false });
    parts.push({ text: passage.slice(from, to), asked: true });
    at = to;
  }
  if (at < passage.length) parts.push({ text: passage.slice(at), asked: false });
  return parts;
}
