import KitBuildingPages from "../../kit/building/BuildingPages";
import type { UnitPagesProps } from "../../types";
import { building4 } from "../building";

/** Building 4's screens, from the shared building template. */
export default function BuildingPages(props: UnitPagesProps) {
  return <KitBuildingPages def={building4} {...props} />;
}
