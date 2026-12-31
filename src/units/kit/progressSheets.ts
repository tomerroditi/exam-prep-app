import type { TFunction } from "i18next";
import { levelLabel } from "../../app/labels";
import type { Cell, Sheet } from "../../components/xlsx";
import type { RosterEntry } from "../../data";
import { averageBest, buildProgress, passedCount, starsFor, strongTopics, weakTopics } from "../../domain/progress";
import { unfinishedOf } from "../../domain/unfinished";
import { recommendationText } from "./reportText";
import type { UnitKit } from "./types";

/**
 * The class's progress in a unit as two spreadsheet tabs: a summary row per student, and each
 * student's best score per task and level. Headers are UI text; task, topic and recommendation
 * text stay in the unit's content language, as on the Progress tab.
 */
export function progressSheets(kit: UnitKit, roster: RosterEntry[], unlockAll: boolean, t: TFunction, ui: { rtl: boolean; dateLocale: string }): Sheet[] {
  const { c, rules } = kit;
  const levels = Array.from({ length: rules.levelCount }, (_, i) => i);
  const levelNames = levels.map((i) => levelLabel(t, i, kit.levelName, kit.locale));
  const uiLevel = (level: number) => levelLabel(t, level, kit.levelName);
  const scored = kit.activities.filter((a) => rules.scoredIds.includes(a.id));
  const topicNames = (topics: string[]) => topics.map((topic) => c(`topics.${topic}`)).join(", ");

  // Only a unit with activities that are saved unfinished gets the column.
  const withUnfinished = roster.some((entry) => unfinishedOf(entry.attempts).length > 0);

  const summary: Cell[][] = [
    [
      t("teacher.colStudent"),
      ...levels.flatMap((level) => [t("teacher.colLevelPassed", { level: uiLevel(level) }), t("teacher.colLevelStars", { level: uiLevel(level) })]),
      t("teacher.colAvg"),
      t("teacher.colWeak"),
      t("teacher.colStrong"),
      t("teacher.colLast"),
      t("teacher.colRec"),
      ...(withUnfinished ? [t("teacher.unfinished")] : []),
    ],
  ];
  const tasks: Cell[][] = [[t("teacher.colStudent"), ...scored.flatMap((a) => levels.map((level) => t("teacher.colTaskLevel", { task: c(`acts.${a.id}.n`), level: uiLevel(level) })))]];

  for (const entry of roster) {
    const p = buildProgress(entry.attempts, rules);
    summary.push([
      entry.student.displayName,
      ...levels.flatMap((level) => [passedCount(p, level, rules), starsFor(p, level, rules)]),
      averageBest(p),
      topicNames(weakTopics(p)),
      topicNames(strongTopics(p)),
      p.lastActiveAt ? new Date(p.lastActiveAt).toLocaleDateString(ui.dateLocale) : t("teacher.never"),
      recommendationText(kit, p, unlockAll, levelNames),
      ...(withUnfinished
        ? [unfinishedOf(entry.attempts).map((u) => `${c(`acts.${u.activityId}.n`)}: ${t("teacher.unfinishedOf", { n: u.answered, total: u.total })}`).join("; ")]
        : []),
    ]);
    tasks.push([entry.student.displayName, ...scored.flatMap((a) => levels.map((level) => p.best[level][a.id] ?? null))]);
  }

  return [
    { name: t("teacher.sheetSummary"), rows: summary, rtl: ui.rtl },
    { name: t("teacher.sheetTasks"), rows: tasks, rtl: ui.rtl },
  ];
}
