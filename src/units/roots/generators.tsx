// The roots unit's questions are the author's own generators (`src/content/roots`), run as she
// wrote them; this file only hands them to the kit.
import { GAME, GEN, type QuizId, type RawQuestion, type Topic } from "../../content/roots";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound } from "../kit/util";
import { ACTIVITIES } from "./config";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

const QUIZZES: QuizId[] = ["root", "odd", "same", "noun", "fill", "spell"];
const topicOf = (id: string) => (ACTIVITIES.find((a) => a.id === id)?.topic ?? "fam") as Topic;
const adapt = (q: RawQuestion, topic: Topic) => fromAuthor(q, topic) as Question;

export const GENERATORS = Object.fromEntries(QUIZZES.map((id) => [id, (L: number) => GEN[id](L).map((q) => adapt(q, topicOf(id)))])) as Record<QuizId, (L: number) => Question[]>;
export const isQuizId = (id: string): id is QuizId => (QUIZZES as string[]).includes(id);

/** A round that mixes the question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound(QUIZZES.map((id) => GENERATORS[id](level)), count);
}

/** The five shared games, with this unit's questions. The escape room's fourth lock is her "pick the family word" question. */
export const rootsArcade: ArcadeConfig = {
  monsters: GAME.mons,
  fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q, "fam"), say: q.say ?? "" })),
  race: (L, n) => GEN.race(L, n).map((q) => adapt(q, "root")),
  fish: (L) => GAME.fish(L),
  wheelLabels: (L) => GAME.wheelLabels(L),
  wheel: (L) => GAME.wheel(L).map((s) => ({ ...s, q: adapt(s.q, "fam") })),
  locks: GAME.locks.map(([id, topic]) => (L: number) => GEN[id](L).map((q) => adapt(q, topic))) as ArcadeConfig["locks"],
};
