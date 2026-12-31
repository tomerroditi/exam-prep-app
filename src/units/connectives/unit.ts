import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/connectives";
import { c } from "../../content/connectives/strings";
import { playShortcuts } from "../shortcuts";
import type { UnitDef } from "../types";
import { ACTIVITIES } from "./config";
import { RULES } from "./rules";

/** Hebrew connectives (מילות קישור), grade 4: what the registry knows about the unit. Its screens load on demand. */
export const connectivesUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "🌈",
  bg: "#eadfff",
  color: "#a78bfa",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  shortcuts: () => playShortcuts(ACTIVITIES, c),
  Pages: lazy(() => import("./pages/ConnectivesPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
