import type { SubjectDef, UnitDef } from "../units/types";
import { Balloon } from "./Balloon";
import { BookBuilding } from "./BookBuilding";

/** The drawing beside a unit's name: a building in a subject of buildings, else a balloon in the next colour. */
export function UnitArt({ subject, unit, index }: { subject: SubjectDef; unit: UnitDef; index: number }) {
  return subject.building ? <BookBuilding /> : <Balloon colour={index}>{unit.icon}</Balloon>;
}
