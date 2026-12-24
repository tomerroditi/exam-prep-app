import "@fontsource/varela-round/hebrew-400.css";
import "@fontsource/varela-round/latin-400.css";
import { Navigate, Route, Routes } from "react-router";
import type { UnitPagesProps } from "../../types";
import { KitProvider } from "../context";
import Play from "../Play";
import BuildingHome from "./BuildingHome";
import { BuildingProvider } from "./context";
import type { BuildingDef } from "./types";

/** A building's screens, mounted by the app shell under `base`: the building and its floors, and the kit's play screen. */
export default function BuildingPages({ def, ...props }: UnitPagesProps & { def: BuildingDef }) {
  return (
    <KitProvider value={def.kit}>
      <BuildingProvider value={def}>
        {/* The author's look (font, colours) covers every screen of the building, the play screen too. */}
        <div className="b5">
          <Routes>
            <Route index element={<BuildingHome {...props} />} />
            <Route path="play/:activityId/:level" element={<Play {...props} />} />
            <Route path="*" element={<Navigate to={props.base} replace />} />
          </Routes>
        </div>
      </BuildingProvider>
    </KitProvider>
  );
}
