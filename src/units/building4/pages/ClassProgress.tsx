import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { building4Kit } from "../kit";

/** The teacher's view of one class in building 4: floors finished, scores, weak topics. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={building4Kit} {...props} />;
}
