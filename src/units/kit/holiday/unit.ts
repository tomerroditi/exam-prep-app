import { lazy, type ComponentType } from "react";
import type { ProgressRules } from "../../../domain/progress";
import i18n from "../../../i18n";
import type { UnitClassProgressProps, UnitDef, UnitPagesProps } from "../../types";
import { floorShortcuts } from "../../shortcuts";

/** The pass mark of a pass quiz (פיץ מעבר), as the author set it in every holiday unit. */
export const HOLIDAY_PASS = 85;
/**
 * What finishes each floor and so opens the next, the same in every holiday unit: the floor 1
 * pass quiz, the "I finished" button of floor 2, the floor 3 pass quiz, and a full piece of
 * writing on floor 4.
 */
export const HOLIDAY_GATES = ["pass1", "floor2", "pass3", "ktiva"];
export const holidayRules: ProgressRules = { levelCount: 4, pass: HOLIDAY_PASS, need: 1, scoredIds: HOLIDAY_GATES, stars: [1, 1], blockRepeats: false, levelTasks: (floor) => [HOLIDAY_GATES[floor]] };

export interface HolidayStrings {
  icon: string;
  c: (key: string, vars?: Record<string, unknown>) => string;
  cList: (key: string) => string[];
}

/**
 * A holiday unit's content strings: its own (`ns`), then the ones every holiday unit shares
 * (`holidays`). Always in Hebrew, the content language, whatever the UI locale is.
 */
export function holidayStrings(ns: string, icon: string): HolidayStrings {
  return {
    icon,
    c: (key, vars) => i18n.t(key, { ns: [ns, "holidays"], lng: "he", ...vars }) as string,
    cList: (key) => i18n.t(key, { ns: [ns, "holidays"], lng: "he", returnObjects: true }) as unknown as string[],
  };
}

type Screens = { default: ComponentType<UnitPagesProps>; ClassProgress: ComponentType<UnitClassProgressProps> };

/** A holiday unit in the catalogue. Its screens and content load only when it is opened. */
export function holidayUnit({ id, strings, bg, color, load }: { id: string; strings: HolidayStrings; bg: string; color: string; load: () => Promise<Screens> }): UnitDef {
  const { c } = strings;
  return {
    id,
    subjectId: "holidays",
    grade: 4,
    icon: strings.icon,
    bg,
    color,
    title: () => c("unit.title"),
    subtitle: () => c("unit.subtitle"),
    contentLocale: "he",
    contentDir: "rtl",
    rules: holidayRules,
    levelName: (level) => c("floors.name", { n: level + 1 }),
    shortcuts: () => floorShortcuts(holidayRules.levelCount, c),
    Pages: lazy(load),
    ClassProgress: lazy(() => load().then((m) => ({ default: m.ClassProgress }))),
  };
}
