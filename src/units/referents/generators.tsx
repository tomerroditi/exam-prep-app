// The referents unit's questions are the author's own generators (`src/content/referents`), run as
// she wrote them; this file only hands them to the kit.
import { GAME, GEN, type QuizId, type RawQuestion, type Topic } from "../../content/referents";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound } from "../kit/util";
import { ACTIVITIES } from "./config";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

const QUIZZES: QuizId[] = ["fill", "isit", "syn", "num", "join"];
const topicOf = (id: string) => (ACTIVITIES.find((a) => a.id === id)?.topic ?? "match") as Topic;
const adapt = (q: RawQuestion, topic: Topic) => fromAuthor(q, topic) as Question;

export const GENERATORS = Object.fromEntries(QUIZZES.map((id) => [id, (L: number) => GEN[id](L).map((q) => adapt(q, topicOf(id)))])) as Record<QuizId, (L: number) => Question[]>;
export const isQuizId = (id: string): id is QuizId => (QUIZZES as string[]).includes(id);

/** A round that mixes the five question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound(QUIZZES.map((id) => GENERATORS[id](level)), count);
}

/** The five games, with this unit's questions. */
export const referentsArcade: ArcadeConfig = {
  monsters: GAME.mons,
  fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q, "match"), say: q.say ?? "" })),
  race: (L, n) => GEN.race(L, n).map((q) => adapt(q, "match")),
  fish: (L) => GAME.fish(L),
  wheelLabels: GAME.wheelLabels,
  wheel: (L) => GAME.wheel(L).map((s) => ({ ...s, q: adapt(s.q, "match") })),
  locks: GAME.locks.map(([id, topic]) => (L: number) => GEN[id](L).map((q) => adapt(q, topic))) as ArcadeConfig["locks"],
};
