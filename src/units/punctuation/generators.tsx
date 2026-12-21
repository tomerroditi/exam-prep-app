// The punctuation unit's questions are the author's own generators (`src/content/punctuation`), run as
// she wrote them; this file only hands them to the kit.
import { GAME, GEN, type QuizId, type RawQuestion, type Topic } from "../../content/punctuation";
import type { ArcadeConfig } from "../kit/arcade/types";
import { fromAuthor } from "../kit/rawQuestion";
import type { Question as KitQuestion } from "../kit/types";
import { mixRound } from "../kit/util";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };

/** Every quiz, and the topic it is tallied under. `role`, `sign`, `name` and `shape` are the escape room's locks. */
const QUIZ_TOPIC: Record<QuizId, Topic> = { miss: "all", speech: "quote", twist: "all", situ: "all", role: "all", sign: "all", name: "all", shape: "all" };
const LISTED = ["miss", "speech", "twist", "situ"] as const;
const adapt = (q: RawQuestion, topic: Topic) => fromAuthor({ ...q, one: Boolean(q.one), letters: Boolean(q.letters) }, topic) as Question;

export const GENERATORS = Object.fromEntries(
  (Object.keys(QUIZ_TOPIC) as QuizId[]).map((id) => [id, (L: number) => GEN[id](L).map((q) => adapt(q, QUIZ_TOPIC[id]))]),
) as Record<QuizId, (L: number) => Question[]>;
export const isQuizId = (id: string): id is (typeof LISTED)[number] => (LISTED as readonly string[]).includes(id);

/** A round that mixes the question kinds, without asking the same thing twice. */
export function mixedQuestions(level: number, count: number): Question[] {
  return mixRound(LISTED.map((id) => GENERATORS[id](level)), count);
}

/** The five shared games, with this unit's questions. */
export const punctuationArcade: ArcadeConfig = {
  monsters: GAME.mons,
  fix: (L, n) => GEN.fix(L, n).map((q) => ({ ...adapt(q, "all"), say: q.say ?? "" })),
  race: (L, n) => GEN.race(L, n).map((q) => adapt(q, "end")),
  fish: (L) => GAME.fish(L),
  wheelLabels: (L) => GAME.wheelLabels(L),
  wheel: (L) => GAME.wheel(L).map((s) => ({ ...s, q: adapt(s.q, "all") })),
  locks: GAME.locks.map(([id, topic]) => (L: number) => GEN[id](L).map((q) => adapt(q, topic))) as ArcadeConfig["locks"],
};
