import { Navigate, Route, Routes } from "react-router";
import type { UnitPagesProps } from "../types";
import Bonus from "./Bonus";
import { KitProvider } from "./context";
import Play from "./Play";
import Report from "./Report";
import type { UnitKit } from "./types";
import UnitHome from "./UnitHome";

/** A unit's screens, mounted by the app shell under `base`: home, lesson, play, bonus games, report. */
export default function KitPages({ kit, ...props }: UnitPagesProps & { kit: UnitKit }) {
  return (
    <KitProvider value={kit}>
      <Routes>
        <Route index element={<UnitHome {...props} />} />
        <Route path="learn" element={<kit.Learn base={props.base} />} />
        <Route path="play/:activityId/:level" element={<Play {...props} />} />
        <Route path="bonus/:gameId/:level" element={<Bonus {...props} />} />
        <Route path="report" element={<Report {...props} />} />
        <Route path="*" element={<Navigate to={props.base} replace />} />
      </Routes>
    </KitProvider>
  );
}
