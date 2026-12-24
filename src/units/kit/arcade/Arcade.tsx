import type { ActivityProps } from "../types";
import Escape from "./Escape";
import Fishing from "./Fishing";
import Monster from "./Monster";
import Race from "./Race";
import type { ArcadeConfig, ArcadeId } from "./types";
import Wheel from "./Wheel";

const GAMES = { monster: Monster, fishing: Fishing, race: Race, wheel: Wheel, escape: Escape };

/** One of the author's five shared games, played with a unit's questions. */
export function ArcadeGame({ id, config, ...props }: ActivityProps & { id: ArcadeId; config: ArcadeConfig }) {
  const Game = GAMES[id];
  return <Game config={config} {...props} />;
}
