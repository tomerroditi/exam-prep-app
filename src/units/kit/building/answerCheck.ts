/**
 * Checks an answer a child wrote in their own words, in the browser: nothing typed is saved or
 * sent. It looks for the ideas the author's sample answer holds, not for its exact wording, so a
 * miss is a nudge to look again and never a score.
 */
export interface AnswerCheck {
  /** Each idea the answer needs, as the words that show it. A word may end in * for any ending. */
  ideas?: string[][];
  /** Words that must not appear: the wrong picks of a "which of these" question. */
  not?: string[];
  /** For a question with no single right answer: how many different words make a real answer. */
  minWords?: number;
}

export type Verdict = "right" | "partial" | "wrong" | "short" | "open";

const PREFIXES = "[ושהבלכמ]{0,3}";

/** The text's words without vowel marks or punctuation. A root written א.נ.ש or א-נ-ש is one word. */
export function answerWords(text: string): string[] {
  return text
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .replace(/["'׳״”“’‘`]/g, "")
    .replace(/(?<![א-ת])([א-ת])[\s.,/־–-]+(?=[א-ת](?![א-ת]))/g, "$1")
    .split(/[^א-תa-zA-Z0-9]+/)
    .filter(Boolean);
}

const has = (words: string[], term: string) => {
  const re = new RegExp(`^${PREFIXES}${term.replace("*", ".*")}$`);
  return words.some((w) => re.test(w));
};

/** Something a written part should tell about, and the words that show it does. */
export interface Subject {
  /** The question put to the child when it is not found: "באיזו עונה?" */
  ask: string;
  words: string[];
}

/** What a text does not seem to tell about yet. */
export const missingSubjects = (text: string, subjects: Subject[]) => {
  const words = answerWords(text);
  return subjects.filter((s) => !s.words.some((term) => has(words, term)));
};

/** Different real words: "אאא אאא" or one word typed again and again is not an answer. */
export const wordCount = (text: string) => new Set(answerWords(text).filter((w) => w.length > 1 && !/^(.)\1+$/.test(w))).size;

export function checkAnswer(text: string, check: AnswerCheck): Verdict {
  if (!check.ideas) return wordCount(text) >= (check.minWords ?? 1) ? "open" : "short";
  const words = answerWords(text);
  const found = check.ideas.filter((idea) => idea.some((term) => has(words, term))).length;
  if (found === 0) return "wrong";
  return found === check.ideas.length && !check.not?.some((term) => has(words, term)) ? "right" : "partial";
}
