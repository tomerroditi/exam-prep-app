// The homonyms unit's questions are the author's own generators (`src/content/homonyms`), run as
// she wrote them; this file only hands them to the kit.
import { GAME, GEN, type QuizId, type RawQuestion, type Topic, type WheelKind } from "../../content/homonyms";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound } from "../kit/util";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

/** The quizzes on the task list, and the topic each is tallied under. `nm` and `gw` are asked only in the games. */
const QUIZ_TOPIC: Record<QuizId, Topic> = { mean: "hg", twin: "hg", nm: "hg", gw: "hg", twinP: "hp", write: "hp", kind: "kind" };
const LISTED = ["mean", "twin", "twinP", "write", "kind"] as const;
const adapt = (q: RawQuestion, topic: Topic) => fromAuthor({ ...q, one: Boolean(q.one) }, topic) as Question;

export const GENERATORS = Object.fromEntries(
  (Object.keys(QUIZ_TOPIC) as QuizId[]).map((id) => [id, (L: number) => GEN[id](L).map((q) => adapt(q, QUIZ_TOPIC[id]))]),
) as Record<QuizId, (L: number) => Question[]>;
export const isQuizId = (id: string): id is (typeof LISTED)[number] => (LISTED as readonly string[]).includes(id);

/** A round that mixes the question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound(LISTED.map((id) => GENERATORS[id](level)), count);
}

/**
 * The five shared games, with this unit's questions. The wheel comes twice, as she has it: how a
 * homograph is read (`wheel`) and what a homophone means (`wheelP`).
 */
export function homonymsArcade(kind: WheelKind): ArcadeConfig {
  const wheelTopic: Topic = kind === "wheel" ? "hg" : "hp";
  return {
    monsters: GAME.mons,
    fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q, "hp"), say: q.say ?? "" })),
    race: (L, n) => GEN.race(L, n).map((q) => adapt(q, "hg")),
    fish: (L) => GAME.fish(L),
    wheelLabels: (L) => GAME.wheelLabels(L, kind),
    wheel: (L) => GAME.wheel(L, kind).map((s) => ({ ...s, q: adapt(s.q, wheelTopic) })),
    locks: GAME.locks.map(([id, topic]) => (L: number) => GEN[id](L).map((q) => adapt(q, topic))) as ArcadeConfig["locks"],
  };
}
