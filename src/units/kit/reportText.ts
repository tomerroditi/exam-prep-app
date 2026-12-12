import { isUnlocked, passedCount, recommend, starString, starsFor, strongTopics, weakTopics, type Progress } from "../../domain/progress";
import type { UnitKit } from "./types";

/** One student's progress in a unit as plain text in the content language: the teacher's Details view. */
export function reportText(kit: UnitKit, p: Progress, who: { name: string; className: string; unlockAll: boolean }, levelNames: string[]): string {
  const { c, rules: RULES } = kit;
  const d = new Date();
  const lines = [c("report.title"), c("report.name", { v: who.name || "-" }), c("report.cls", { v: who.className || "-" }), c("report.date", { v: `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}` })];
  levelNames.forEach((name, level) => {
    lines.push(
      "",
      c("report.level", {
        level: name,
        locked: isUnlocked(p, level, RULES, who.unlockAll) ? "" : c("report.locked"),
        passed: passedCount(p, level, RULES),
        stars: starString(starsFor(p, level, RULES)),
      }),
    );
    const played = kit.activities.filter((a) => a.scored && p.plays[level][a.id]);
    if (!played.length) lines.push(c("report.notPracticed"));
    for (const a of played)
      lines.push(c("report.line", { act: c(`acts.${a.id}.n`), plays: p.plays[level][a.id], unit: c(a.game ? "report.games" : "report.rounds"), best: p.best[level][a.id] }));
  });
  const names = (topics: string[]) => topics.map((t) => c(`topics.${t}`)).join(", ");
  const strong = strongTopics(p);
  const weak = weakTopics(p);
  lines.push("", c("report.strong", { v: strong.length ? names(strong) : c("report.noData") }), c("report.weak", { v: weak.length ? names(weak) : c("report.none") }));
  lines.push("", c("report.rec", { v: recommendationText(kit, p, who.unlockAll, levelNames) }), "", c("unit.credit"));
  return lines.join("\n");
}

export function recommendationText(kit: UnitKit, p: Progress, unlockAll: boolean, levelNames: string[]): string {
  const { c } = kit;
  const rec = recommend(p, kit.rules, unlockAll);
  let text: string;
  if (rec.kind === "start") return c("report.recStart");
  if (rec.kind === "levelUp") text = c("report.recUp", { level: levelNames[rec.level] });
  else if (rec.kind === "continue") text = c("report.recContinue", { level: levelNames[rec.level], acts: rec.activities.map((id) => c(`acts.${id}.n`)).join(c("report.and")) });
  else text = c("report.recDone");
  return rec.weak ? text + c("report.recWeak", { topic: c(`topics.${rec.weak}`) }) : text;
}
