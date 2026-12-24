import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { factOpinionKit } from "../kit";

/** The fact-and-opinion unit's screens, mounted by the app shell under `base`. */
export default function FactOpinionPages(props: UnitPagesProps) {
  return <KitPages kit={factOpinionKit} {...props} />;
}
