// The numbers unit's questions are the author's own generators (`src/content/numbers`), run as she
// wrote them; this file only hands them to the kit.
import { GAME, GEN, type QuizId, type RawQuestion, type Topic } from "../../content/numbers";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound } from "../kit/util";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

/** Every quiz, and the topic it is tallied under. `num` and `phrase` are asked only in the games. */
const QUIZ_TOPIC: Record<QuizId, Topic> = { count: "form", place: "ord", fill: "form", gender: "gen", use: "use", num: "form", phrase: "form" };
const LISTED = ["count", "place", "fill", "gender", "use"] as const;
const adapt = (q: RawQuestion, topic: Topic) => fromAuthor({ ...q, one: Boolean(q.one) }, topic) as Question;

export const GENERATORS = Object.fromEntries(
  (Object.keys(QUIZ_TOPIC) as QuizId[]).map((id) => [id, (L: number) => GEN[id](L).map((q) => adapt(q, QUIZ_TOPIC[id]))]),
) as Record<QuizId, (L: number) => Question[]>;
export const isQuizId = (id: string): id is (typeof LISTED)[number] => (LISTED as readonly string[]).includes(id);

/** A round that mixes the question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound(LISTED.map((id) => GENERATORS[id](level)), count);
}

/** The five shared games, with this unit's questions. */
export const numbersArcade: ArcadeConfig = {
  monsters: GAME.mons,
  fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q, "form"), say: q.say ?? "" })),
  race: (L, n) => GEN.race(L, n).map((q) => adapt(q, "form")),
  fish: (L) => GAME.fish(L),
  wheelLabels: (L) => GAME.wheelLabels(L),
  wheel: (L) => GAME.wheel(L).map((s) => ({ ...s, q: adapt(s.q, "form") })),
  locks: GAME.locks.map(([id, topic]) => (L: number) => GEN[id](L).map((q) => adapt(q, topic))) as ArcadeConfig["locks"],
};
