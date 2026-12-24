import { Fragment } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../app/session";
import { Content, useDialogs } from "../../components/ui";
import { LevelChips, type LevelChip } from "../../components/LevelChips";
import { BonusCards } from "../../games/BonusCards";
import { freeActivities, isBlocked, isUnlocked, passedCount, starString, starsFor, usedBefore } from "../../domain/progress";
import type { UnitPagesProps } from "../types";
import { useKit } from "./context";
import type { KitActivity } from "./types";

/**
 * The unit's first page: choose a level, then a task. A level shows only the tasks still open
 * there; "all levels" (`?level=all`) shows every task with a button for each level.
 */
export default function UnitHome({ session, base, unlockAll, bonusGames }: UnitPagesProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dialogs = useDialogs();
  const [params, setParams] = useSearchParams();
  const kit = useKit();
  const { c, rules: RULES, activities: ACTIVITIES } = kit;
  const { levelCount: LEVEL_COUNT, need: NEED, pass: PASS } = RULES;
  const { progress: p, isPending } = useMyProgress(session, kit.id, RULES);

  const all = LEVEL_COUNT > 1 && params.get("level") === "all";
  const wanted = Number(params.get("level") ?? 0);
  const L = wanted >= 0 && wanted < LEVEL_COUNT && isUnlocked(p, wanted, RULES, unlockAll) ? wanted : 0;
  const levelName = (level: number) => t(`levels.${level}`);
  const levels = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
  // A unit with one level has nothing to choose or open: it shows how far the child is instead.
  const single = LEVEL_COUNT === 1;
  // Passed tasks across the levels, each level counting up to what it needs to open the next.
  const passedAll = levels.reduce((n, level) => n + Math.min(NEED, passedCount(p, level, RULES)), 0);
  // A scored activity the rules do not count is an extra game, listed under its own heading.
  const isExtra = (a: KitActivity) => a.scored && !RULES.scoredIds.includes(a.id);
  const blockedHere = (a: KitActivity) => isBlocked(p, a.id, L, RULES, unlockAll);
  const open = (a: KitActivity, level: number) => void navigate(a.id === "learn" ? `${base}/learn?level=${level}` : a.lesson ? `${base}/learn?level=${level}&lesson=${a.id}` : `${base}/play/${a.id}/${level}`);

  /** Where one task (or bonus game) stands at each level, for the all-levels view. */
  const chipsFor = (id: string): LevelChip[] =>
    levels.map((level) => {
      const best = p.best[level][id];
      if (!isUnlocked(p, level, RULES, unlockAll)) return { level, name: levelName(level), state: "locked" };
      if (isBlocked(p, id, level, RULES, unlockAll)) return { level, name: levelName(level), mark: "✓", state: "used" };
      return { level, name: levelName(level), mark: best === undefined ? undefined : `${best}%`, state: best !== undefined && best >= PASS ? "passed" : "open" };
    });
  /** A level button on a card: a locked or used level explains itself instead of opening. */
  const pick = (id: string, chip: LevelChip, go: () => void) => {
    if (chip.state === "locked") return dialogs.notify(t("home.lockedToast", { need: NEED }));
    if (chip.state === "used") return dialogs.notify(t("home.usedToast", { used: levelName(usedBefore(p, id, chip.level, RULES)), level: chip.name, free: freeActivities(p, chip.level, RULES).length }));
    go();
  };

  if (isPending) return <p className="sub">{t("common.loading")}</p>;

  return (
    <>
      <div className="top">
        <Content locale={kit.locale} dir={kit.dir}>
          <span className="tag">{c("unit.tag")}</span>
          <h1>
            {kit.icon} {c("unit.title")}
          </h1>
          <div className="sub">{c("unit.subtitle")}</div>
        </Content>
      </div>
      {single ? (
        <div className="card unit-meter">
          <b>{t("home.passedOf", { n: passedCount(p, 0, RULES), need: NEED })}</b>
          <div className="meter">
            <i style={{ width: `${Math.min(100, (passedCount(p, 0, RULES) / NEED) * 100)}%` }} />
          </div>
        </div>
      ) : (
      <>
      <h2>{t("home.chooseLevel")}</h2>
      <div className="path levels" style={{ marginBlockEnd: 8 }}>
        <button type="button" className={`lvl all ${all ? "sel" : ""}`} aria-pressed={all} onClick={() => setParams({ level: "all" }, { preventScrollReset: true })}>
          <b>{t("home.allLevels")}</b>
          <small>{t("home.allLevelsDesc")}</small>
          <div className="stars" aria-hidden="true">
            {t("home.starsOf", { n: levels.reduce((n, level) => n + starsFor(p, level, RULES), 0), max: 3 * LEVEL_COUNT })}
          </div>
          <div className="meter">
            <i style={{ width: `${Math.min(100, (passedAll / (NEED * LEVEL_COUNT)) * 100)}%` }} />
          </div>
          <small>{t("home.passedOf", { n: passedAll, need: NEED * LEVEL_COUNT })}</small>
        </button>
        {levels.map((level) => {
          const unlocked = isUnlocked(p, level, RULES, unlockAll);
          const passed = passedCount(p, level, RULES);
          return (
            <button
              key={level}
              type="button"
              className={`lvl l${level} ${!all && level === L ? "sel" : ""} ${unlocked ? "" : "locked"}`}
              aria-pressed={!all && level === L}
              onClick={() => (unlocked ? setParams({ level: String(level) }, { preventScrollReset: true }) : dialogs.notify(t("home.lockedToast", { need: NEED })))}
            >
              <b>
                {unlocked ? "" : "🔒 "}
                {levelName(level)}
              </b>
              {kit.levelDesc ? (
                <small lang={kit.locale} dir={kit.dir}>
                  {kit.levelDesc(level)}
                </small>
              ) : (
                <small>{t(`levelDesc.${level}`)}</small>
              )}
              <div className="stars" aria-hidden="true">
                {starString(starsFor(p, level, RULES))}
              </div>
              <div className="meter">
                <i style={{ width: `${Math.min(100, (passed / NEED) * 100)}%` }} />
              </div>
              <small>{t("home.passedOf", { n: passed, need: NEED })}</small>
            </button>
          );
        })}
      </div>
      <p className="sub" style={{ margin: "0 0 16px" }}>
        {unlockAll ? t("home.unlockedByTeacher") : t(kit.helpHtml ? "home.unlockRule" : "home.unlockRulePlain", { need: NEED, pass: PASS })}
      </p>
      {!all && ACTIVITIES.some(blockedHere) && <div className="tip blue">{t("home.otherTasks")}</div>}
      </>
      )}

      <h2>{single ? t("home.chooseTaskPlain") : all ? t("home.chooseTaskAll") : t("home.chooseTask", { level: levelName(L) })}</h2>
      {all && <p className="sub" style={{ margin: "0 0 10px" }}>{t("home.allLevelsHint")}</p>}
      {[ACTIVITIES.filter((a) => !isExtra(a)), ACTIVITIES.filter(isExtra)]
        .map((group) => (all ? group : group.filter((a) => !blockedHere(a))))
        .map((group, extras) => group.length > 0 && (
      <section key={extras}>
      {extras === 1 && (
        <Content locale={kit.locale} dir={kit.dir}>
          <h2 style={{ marginBlockStart: 22 }}>{c("unit.extrasTitle")}</h2>
          <p className="sub" style={{ margin: "0 0 10px" }}>
            {c("unit.extrasIntro")}
          </p>
        </Content>
      )}
      <Content className="acts" locale={kit.locale} dir={kit.dir}>
        {group.map((a, k) => {
          // Where the part of the list changes, its heading comes first.
          const heading = a.section && a.section !== group[k - 1]?.section && (
            <div className="act-sec">
              <h2>{c(`sections.${a.section}.title`)}</h2>
              <p className="sub">{c(`sections.${a.section}.sub`)}</p>
            </div>
          );
          const face = (
            <>
              <span className="ic" aria-hidden="true">
                {a.icon}
              </span>
              <h3>
                {c(`acts.${a.id}.n`)}
                {a.game && <span style={{ fontSize: 13, background: "#fff", borderRadius: 10, padding: "0 8px", verticalAlign: "middle", marginInlineStart: 6 }}>{t("common.game")}</span>}
              </h3>
              <p>{c(`acts.${a.id}.p`)}</p>
            </>
          );
          if (all) {
            return (
              <Fragment key={a.id}>
              {heading}
              <div className={`act ${a.wide ? "wide" : ""} ${a.game ? "game" : ""}`} style={{ ["--c" as string]: a.color, ["--bg" as string]: a.bg }}>
                {face}
                <LevelChips chips={chipsFor(a.id)} label={t("home.playAtLevel")} onPick={(chip) => pick(a.id, chip, () => open(a, chip.level))} />
              </div>
              </Fragment>
            );
          }
          const best = p.best[L][a.id];
          const done = best !== undefined && best >= PASS;
          const note = a.scored && best !== undefined ? (done ? t("home.doneNote") : t("home.retryNote", { pass: PASS })) : "";
          return (
            <Fragment key={a.id}>
            {heading}
            <button
              type="button"
              className={`act ${a.wide ? "wide" : ""} ${a.game ? "game" : ""} ${done ? "donecard" : ""}`}
              style={{ ["--c" as string]: a.color, ["--bg" as string]: a.bg }}
              onClick={() => open(a, L)}
            >
              {a.scored && best !== undefined && (
                <span className="score" style={{ color: done ? "var(--ok)" : "var(--bad)" }}>
                  {done ? "✓ " : ""}
                  {best}%
                </span>
              )}
              {face}
              {note && (
                <span className="note" style={{ color: done ? "var(--ok)" : "var(--bad)" }}>
                  {note}
                </span>
              )}
            </button>
            </Fragment>
          );
        })}
      </Content>
      </section>
      ))}
      <BonusCards
        bonusGames={bonusGames}
        base={base}
        level={L}
        progress={p}
        allLevels={all ? { chips: chipsFor, label: t("home.playAtLevel"), onPick: (id, chip, go) => pick(id, chip, go) } : undefined}
      />
      {dialogs.node}
    </>
  );
}
