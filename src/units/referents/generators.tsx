import { Html } from "../../components/ui";
import { COMPLETE, IS_REFERENT, JOIN, NUMBER, SYNONYM, type BlankItem, type Topic } from "../../content/referents";
import { c } from "../../content/referents/strings";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound, shuffle } from "../kit/util";
import { ROUND, type QuizId } from "./config";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

const hl = (word: string) => `<span class="hl">${word}</span>`;
const smallSentence = (html: string) => `<div class="sentence" style="font-size:19px;margin:6px 0">${html}</div>`;

/** Choose the word that goes in the sentence's gap. The explanation shows the sentence complete. */
function blankQuestion(id: QuizId, topic: Topic, item: BlankItem, mixOptions: boolean): Question {
  const [before, after] = item.s.split("{}");
  const ans = item.o[item.a];
  return {
    topic,
    key: `${id}:${item.s}`,
    head: c(`q.${id}Head`),
    body: (
      <div className="sentence">
        {before}
        <span className="blank">?</span>
        {after}
      </div>
    ),
    opts: mixOptions ? shuffle(item.o) : item.o,
    ans,
    optsClass: "three",
    after: smallSentence(before + hl(ans) + after) + item.why,
  };
}

const BANKS: Record<QuizId, () => Question[]> = {
  // The options keep the order they were written in: הוא, היא, הם.
  complete: () => COMPLETE.map((item) => blankQuestion("complete", "agree", item, false)),
  isref: () =>
    IS_REFERENT.map((item) => ({
      topic: "spot",
      key: `isref:${item.s}`,
      head: c("q.isrefHead"),
      body: <Html className="sentence" html={item.s.replace(/\{(.+?)\}/, hl("$1"))} />,
      opts: [c("q.isrefYes"), c("q.isrefNo")],
      ans: c(item.y ? "q.isrefYes" : "q.isrefNo"),
      after: item.why,
    })),
  synonym: () => SYNONYM.map((item) => blankQuestion("synonym", "synonym", item, true)),
  number: () => NUMBER.map((item) => blankQuestion("number", "number", item, true)),
  join: () =>
    JOIN.map((item) => ({
      topic: "possessive",
      key: `join:${item.w}`,
      head: c("q.joinHead"),
      body: (
        <div className="bigword" style={{ fontSize: 30 }}>
          {item.w} = ?
        </div>
      ),
      opts: shuffle(item.o),
      ans: item.o[item.a],
      optsClass: "three",
      after: `${item.w} = <b>${item.o[item.a]}</b>`,
    })),
};

/** A round of one extra game: eight of its questions, in a new order every time. */
export const GENERATORS = Object.fromEntries((Object.keys(BANKS) as QuizId[]).map((id) => [id, () => shuffle(BANKS[id]()).slice(0, ROUND)])) as Record<QuizId, () => Question[]>;

export const isQuizId = (id: string): id is QuizId => id in BANKS;

/** A round that mixes the five question kinds, for the bonus games. The unit has no levels. */
export function mixedQuestions(_level: number, count: number): Question[] {
  return mixRound(
    (Object.keys(BANKS) as QuizId[]).map((id) => shuffle(BANKS[id]())),
    count,
  );
}
