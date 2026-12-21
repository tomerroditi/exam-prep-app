import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { numbersKit } from "../kit";

/** The numbers unit's screens, mounted by the app shell under `base`. */
export default function NumbersPages(props: UnitPagesProps) {
  return <KitPages kit={numbersKit} {...props} />;
}
