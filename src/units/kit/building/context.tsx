import { createContext, useContext } from "react";
import type { BuildingActivity, BuildingDef } from "./types";

const BuildingContext = createContext<BuildingDef | null>(null);
export const BuildingProvider = BuildingContext.Provider;

/** The building whose pages are on screen. Only inside `BuildingPages`. */
export function useBuilding(): BuildingDef {
  const def = useContext(BuildingContext);
  if (!def) throw new Error("useBuilding outside BuildingPages");
  return def;
}

/** A task of the building, by id. */
export function buildingActivity(def: BuildingDef, id: string): BuildingActivity {
  const a = def.activities.find((x) => x.id === id);
  if (!a) throw new Error(`no task ${id} in ${def.kit.id}`);
  return a;
}
