// The catalogue of bonus games. Like the catalogue of units it lives in code; the database
// stores only which games are on for a class (class_bonus_games).
import { lazy } from "react";
import type { BonusGameDef } from "./types";

export const BONUS_GAMES: BonusGameDef[] = [
  { id: "rocket", icon: "🚀", bg: "#dfe6ff", color: "#7b8cff", questions: 10, Game: lazy(() => import("./Rocket")) },
  { id: "tower", icon: "🏗️", bg: "#ffe9c9", color: "#ffb347", questions: 10, Game: lazy(() => import("./Tower")) },
  { id: "treasure", icon: "🗺️", bg: "#d9f5e4", color: "#5fcf95", questions: 9, Game: lazy(() => import("./Treasure")) },
];

export const bonusGameById = (id: string): BonusGameDef | undefined => BONUS_GAMES.find((g) => g.id === id);

/** The activity id a bonus game's attempts are saved under. It is in no unit's scored list, so it never opens a level. */
export const bonusActivityId = (gameId: string) => `bonus-${gameId}`;
