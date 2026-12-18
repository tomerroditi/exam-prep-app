import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { hanukkahKit } from "../kit";

/** The teacher's view of one class in the Hanukkah building: floors finished, scores, weak topics. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={hanukkahKit} {...props} />;
}
