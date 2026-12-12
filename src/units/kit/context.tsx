import { createContext, useContext } from "react";
import type { UnitKit } from "./types";

const KitContext = createContext<UnitKit | null>(null);
export const KitProvider = KitContext.Provider;

/** The unit whose pages are on screen. Only inside `KitPages`. */
export function useKit(): UnitKit {
  const kit = useContext(KitContext);
  if (!kit) throw new Error("useKit outside KitPages");
  return kit;
}
