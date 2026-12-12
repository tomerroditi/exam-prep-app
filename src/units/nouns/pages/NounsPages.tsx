import { Navigate, Route, Routes } from "react-router";
import type { UnitPagesProps } from "../../types";
import Bonus from "./Bonus";
import Learn from "./Learn";
import Play from "./Play";
import Report from "./Report";
import UnitHome from "./UnitHome";

/** The nouns unit's own screens, mounted by the app shell under `base`. */
export default function NounsPages(props: UnitPagesProps) {
  return (
    <Routes>
      <Route index element={<UnitHome {...props} />} />
      <Route path="learn" element={<Learn base={props.base} />} />
      <Route path="play/:activityId/:level" element={<Play {...props} />} />
      <Route path="bonus/:gameId/:level" element={<Bonus {...props} />} />
      <Route path="report" element={<Report {...props} />} />
      <Route path="*" element={<Navigate to={props.base} replace />} />
    </Routes>
  );
}
