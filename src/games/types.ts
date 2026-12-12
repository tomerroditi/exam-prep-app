// Bonus games: game shells that work in every unit by asking the unit's own questions exactly
// as their author wrote them (docs/adr/0004). The shell owns the scene; the unit owns the question.
import type { ComponentType, LazyExoticComponent, ReactNode } from "react";
import type { TopicTally } from "../data/types";

export interface BonusCardHandlers {
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
  /** This is the round's last question: the unit's "next" button should say so. */
  last: boolean;
}

/** One round of a unit's own questions, handed to a bonus game. */
export interface BonusRound {
  length: number;
  topicOf: (index: number) => string;
  /** The unit's own question card, with its explanation and help. It calls the handlers. */
  card: (index: number, handlers: BonusCardHandlers) => ReactNode;
}

export interface BonusResult {
  correct: number;
  total: number;
  topics: Record<string, TopicTally>;
}

export interface BonusGameProps {
  round: BonusRound;
  /** Right answers that make the round a pass: the scene's goal. */
  goal: number;
  onFinish: (result: BonusResult) => void;
}

export interface BonusGameDef {
  /** Equals `class_bonus_games.game_id`. Its name and description are UI chrome: `bonus.games.<id>`. */
  id: string;
  icon: string;
  bg: string;
  color: string;
  /** Questions in one round. */
  questions: number;
  Game: LazyExoticComponent<ComponentType<BonusGameProps>>;
}
