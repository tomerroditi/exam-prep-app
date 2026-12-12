import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { nounsKit } from "../kit";

/** The nouns unit's own screens, mounted by the app shell under `base`. */
export default function NounsPages(props: UnitPagesProps) {
  return <KitPages kit={nounsKit} {...props} />;
}
