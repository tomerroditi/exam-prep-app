import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { rootsKit } from "../kit";

/** The roots unit's screens, mounted by the app shell under `base`. */
export default function RootsPages(props: UnitPagesProps) {
  return <KitPages kit={rootsKit} {...props} />;
}
