// The fact-and-opinion unit's questions are the author's own generators (`src/content/fact-opinion`), run as she
// wrote them; this file only hands them to the kit.
import { GAME, GEN, type QuizId, type RawQuestion, type Topic } from "../../content/fact-opinion";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound } from "../kit/util";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

/** Every quiz, and the topic it is tallied under. `hk` is one of the escape room's locks, and `race` the race's questions. */
const QUIZ_TOPIC: Record<QuizId, Topic> = { fo: "fo", sig: "sig", hk: "hk", arg: "arg", race: "fo" };
const LISTED = ["fo", "sig", "arg"] as const;
/** The author's round size (her `bank`), for the quizzes that take a count. */
const ROUND = 8;
const adapt = (q: RawQuestion, topic: Topic) => fromAuthor({ ...q, one: Boolean(q.one), letters: false }, q.topic ?? topic) as Question;

export const GENERATORS = Object.fromEntries(
  (Object.keys(QUIZ_TOPIC) as QuizId[]).map((id) => [id, (L: number) => GEN[id](L, ROUND).map((q) => adapt(q, QUIZ_TOPIC[id]))]),
) as Record<QuizId, (L: number) => Question[]>;
export const isQuizId = (id: string): id is (typeof LISTED)[number] => (LISTED as readonly string[]).includes(id);

/** A round that mixes the question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound(LISTED.map((id) => GENERATORS[id](level)), count);
}

/** The shared games, with this unit's questions (the unit plays the monster and the escape room). */
export const factOpinionArcade: ArcadeConfig = {
  monsters: GAME.mons,
  fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q, "hk"), say: q.say ?? "" })),
  race: (L, n) => GEN.race(L, n).map((q) => adapt(q, "fo")),
  fish: (L) => GAME.fish(L),
  wheelLabels: (L) => GAME.wheelLabels(L),
  wheel: (L) => GAME.wheel(L).map((s) => ({ ...s, q: adapt(s.q, "fo") })),
  locks: GAME.locks.map(([id, topic]) => (L: number) => GEN[id](L, ROUND).map((q) => adapt(q, topic))) as ArcadeConfig["locks"],
};
