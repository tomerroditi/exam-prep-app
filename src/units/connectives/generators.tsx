import { CATS, FILL, GAME, GEN, MAIN, WORDS, around, categoryOf, shown, type Category, type FillItem, type RawQuestion } from "../../content/connectives";
import { c } from "../../content/connectives/strings";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound, pick, shuffle } from "../kit/util";
import { CLASSIFY_ROUND, ROUND, type QuizId } from "./config";

/** A question of this unit: its topic is the connective's category, and it knows its connective. */
export type Question = KitQuestion & { topic: Category; word: string };

const GROUP_NAMES = MAIN.map((k) => CATS[k].n);

/** A group's name with its colour dot, as an answer option. */
function groupLabel(name: string) {
  const key = MAIN.find((k) => CATS[k].n === name);
  return (
    <>
      {key && <span className="dot" style={{ background: CATS[key].hex }} />}
      {name}
    </>
  );
}

/** The sentence with a gap where the connective goes. */
function Gapped({ item }: { item: FillItem }) {
  const [before, after] = item.s.split("{}");
  return (
    <div className="sentence">
      {before}
      <span className="blank">?</span>
      {/^[,.:;]/.test(after) ? "" : " "}
      {after}
    </div>
  );
}
/** The sentence with a connective in place, marked. */
function Marked({ item, word }: { item: FillItem; word: string }) {
  const { before, after, gap } = around(item.s, word);
  return (
    <div className="sentence">
      {before}
      <span className="hl">{word}</span>
      {gap}
      {after}
    </div>
  );
}
/** The same, as explanation HTML (trusted unit content). */
function markedHtml(item: FillItem, word: string): string {
  const { before, after, gap } = around(item.s, word);
  return `<div class="sentence" style="font-size:19px;margin:6px 0">${before}<span class="hl">${word}</span>${gap}${after}</div>`;
}

export const GENERATORS: Record<QuizId, (L: number) => Question[]> = {
  fill: (L) =>
    shuffle(FILL[L])
      .slice(0, ROUND)
      .map((x) => ({
        topic: x.c,
        word: x.a,
        key: x.s,
        head: c("q.fillHead"),
        body: <Gapped item={x} />,
        opts: shuffle([x.a, ...x.d]),
        ans: x.a,
        optLabel: shown,
        after: markedHtml(x, x.a) + c("q.fillAfter", { a: x.a, cat: CATS[x.c].n, q: CATS[x.c].q }),
      })),

  relation: (L) =>
    shuffle(FILL[L].filter((x) => x.c !== "example"))
      .slice(0, ROUND)
      .map((x) => ({
        topic: x.c,
        word: x.a,
        key: x.s,
        head: c("q.relationHead"),
        body: <Marked item={x} word={x.a} />,
        opts: GROUP_NAMES,
        ans: CATS[x.c].n,
        optLabel: groupLabel,
        after: `<b>${CATS[x.c].n}</b>: ${CATS[x.c].d}`,
      })),

  classify(L) {
    let words = WORDS.filter((w) => w.l === L && w.c !== "example");
    // A level with few words of its own is filled up with words from the easier levels.
    if (words.length < CLASSIFY_ROUND) words = words.concat(shuffle(WORDS.filter((w) => w.l < L && w.c !== "example")).slice(0, CLASSIFY_ROUND - words.length));
    return shuffle(words)
      .slice(0, CLASSIFY_ROUND)
      .map((w) => ({
        topic: w.c,
        word: w.w,
        key: w.w,
        head: c("q.classifyHead"),
        body: <div className="bigword">{shown(w.w)}</div>,
        opts: GROUP_NAMES,
        ans: CATS[w.c].n,
        optLabel: groupLabel,
        after: c("q.classifyAfter", { w: w.w, cat: CATS[w.c].n, q: CATS[w.c].q, ex: CATS[w.c].ex }),
      }));
  },

  tf: (L) =>
    shuffle(FILL[L])
      .slice(0, ROUND)
      .map((x) => {
        const good = Math.random() < 0.5;
        const word = good ? x.a : pick(x.d);
        const yes = c("q.tfYes");
        const no = c("q.tfNo");
        return {
          topic: x.c,
          word: x.a,
          key: x.s,
          head: c("q.tfHead"),
          body: <Marked item={x} word={word} />,
          opts: [yes, no],
          ans: good ? yes : no,
          after: good ? c("q.tfAfterGood", { a: x.a, cat: CATS[x.c].n }) : c("q.tfAfterBad", { w: word, sentence: markedHtml(x, x.a), cat: CATS[x.c].n, q: CATS[x.c].q }),
        };
      }),
};

export const isQuizId = (id: string): id is QuizId => id in GENERATORS;

/** A round that mixes the four question kinds, without asking about the same sentence or word twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound([GENERATORS.fill(level), GENERATORS.classify(level), GENERATORS.relation(level), GENERATORS.tf(level)], count);
}

/** One of the author's game questions: tallied under its connective's group, joining words shown with "...". */
const adapt = (q: RawQuestion): Question & { say?: string } => ({ ...fromAuthor(q, categoryOf(q.word) ?? "add", shown), topic: categoryOf(q.word) ?? "add", word: q.word });
const groupOf = (name: string): Category => MAIN.find((k) => CATS[k].n === name) ?? "add";

/** The five games, with this unit's questions. */
export const connectivesArcade: ArcadeConfig = {
  monsters: GAME.mons,
  fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q), say: q.say ?? "" })),
  race: (L, n) => GEN.race(L, n).map(adapt),
  // A fishing round is tallied under the group it fishes for.
  fish: (L) => GAME.fish(L).map((round) => ({ ...round, help: groupOf(round.title) })),
  wheelLabels: GAME.wheelLabels,
  wheel: (L) => GAME.wheel(L).map((s) => ({ ...s, q: adapt(s.q) })),
  locks: GAME.locks.map(([id]) => (L: number) => GENERATORS[id](L) as KitQuestion[]) as ArcadeConfig["locks"],
};
