import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { idiomsKit } from "../kit";

/** The teacher's view of one class in the idioms unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={idiomsKit} {...props} />;
}
