import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/punctuation";
import { c } from "../../content/punctuation/strings";
import type { UnitDef } from "../types";
import { RULES } from "./rules";

/** Hebrew punctuation (סימני פיסוק), grade 4. Its screens load on demand. */
export const punctuationUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "❗",
  bg: "#ffd6e7",
  color: "#ff7aa2",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  Pages: lazy(() => import("./pages/PunctuationPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
