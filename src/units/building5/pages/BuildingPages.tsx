import KitBuildingPages from "../../kit/building/BuildingPages";
import type { UnitPagesProps } from "../../types";
import { building5 } from "../building";

/** Building 5's screens, from the shared building template. */
export default function BuildingPages(props: UnitPagesProps) {
  return <KitBuildingPages def={building5} {...props} />;
}
