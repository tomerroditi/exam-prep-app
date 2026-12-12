import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { connectivesKit } from "../kit";

/** The connectives unit's screens, mounted by the app shell under `base`. */
export default function ConnectivesPages(props: UnitPagesProps) {
  return <KitPages kit={connectivesKit} {...props} />;
}
