import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { synonymsKit } from "../kit";

/** The synonyms unit's screens, mounted by the app shell under `base`. */
export default function SynonymsPages(props: UnitPagesProps) {
  return <KitPages kit={synonymsKit} {...props} />;
}
