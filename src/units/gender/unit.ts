import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/gender";
import { c } from "../../content/gender/strings";
import type { UnitDef } from "../types";
import { RULES } from "./rules";

/** Masculine and feminine, singular and plural in Hebrew (זכר ונקבה, יחיד ורבים), grade 4. Its screens load on demand. */
export const genderUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "🤴",
  bg: "#e6e0ff",
  color: "#8f7cf0",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  Pages: lazy(() => import("./pages/GenderPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
