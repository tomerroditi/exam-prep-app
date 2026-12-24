import KitBuildingPages from "../../kit/building/BuildingPages";
import type { UnitPagesProps } from "../../types";
import { hanukkah } from "../building";

/** The Hanukkah building's screens, from the shared building template. */
export default function BuildingPages(props: UnitPagesProps) {
  return <KitBuildingPages def={hanukkah} {...props} />;
}
