import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/hanukkah";
import { c } from "../../content/hanukkah/strings";
import type { UnitDef } from "../types";
import { RULES } from "./rules";

/** The Hanukkah building (בניין חנוכה — יחידת חגים), grade 4: four floors, each opened by the one below. Its screens load on demand. */
export const hanukkahUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "buildings",
  grade: 4,
  icon: "🕎",
  bg: "#fde2ec",
  color: "#f2a7c3",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  levelName: (level) => c("floors.name", { n: level + 1 }),
  Pages: lazy(() => import("./pages/BuildingPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
