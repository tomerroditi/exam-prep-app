import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/building4";
import { c } from "../../content/building4/strings";
import { floorShortcuts } from "../shortcuts";
import type { UnitDef } from "../types";
import { LEVEL_COUNT } from "./config";
import { RULES } from "./rules";

/** Building 4 (בניין 4: היכרות עם יורם טהרלב), grade 4: four floors, each opened by the one below. Its screens load on demand. */
export const building4Unit: UnitDef = {
  id: UNIT_ID,
  subjectId: "buildings",
  grade: 4,
  icon: "🏢",
  bg: "#e5dcf8",
  color: "#baa7e9",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  levelName: (level) => c("floors.name", { n: level + 1 }),
  shortcuts: () => floorShortcuts(LEVEL_COUNT, c),
  Pages: lazy(() => import("./pages/BuildingPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
