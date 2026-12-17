import "@fontsource/varela-round/hebrew-400.css";
import "@fontsource/varela-round/latin-400.css";
import { Navigate, Route, Routes } from "react-router";
import { KitProvider } from "../../kit/context";
import Play from "../../kit/Play";
import type { UnitPagesProps } from "../../types";
import { building5Kit } from "../kit";
import BuildingHome from "./BuildingHome";

/** Building 5's screens, mounted by the app shell under `base`: the building and its floors, and the kit's play screen. */
export default function BuildingPages(props: UnitPagesProps) {
  return (
    <KitProvider value={building5Kit}>
      {/* The author's look (font, colours) covers every screen of the building, the play screen too. */}
      <div className="b5">
        <Routes>
          <Route index element={<BuildingHome {...props} />} />
          <Route path="play/:activityId/:level" element={<Play {...props} />} />
          <Route path="*" element={<Navigate to={props.base} replace />} />
        </Routes>
      </div>
    </KitProvider>
  );
}
