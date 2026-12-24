import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { punctuationKit } from "../kit";

/** The punctuation unit's screens, mounted by the app shell under `base`. */
export default function PunctuationPages(props: UnitPagesProps) {
  return <KitPages kit={punctuationKit} {...props} />;
}
