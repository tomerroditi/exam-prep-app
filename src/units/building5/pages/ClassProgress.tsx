import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { building5Kit } from "../kit";

/** The teacher's view of one class in building 5: floors finished, scores, weak topics. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={building5Kit} {...props} />;
}
