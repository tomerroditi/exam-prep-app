import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { personsKit } from "../kit";

/** The teacher's view of one class in the persons, tenses and imperative unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={personsKit} {...props} />;
}
