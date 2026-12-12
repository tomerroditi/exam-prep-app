import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress } from "../../app/session";
import { Content, useDialogs } from "../../components/ui";
import { BonusCards } from "../../games/BonusCards";
import { freeActivities, isBlocked, isUnlocked, passedCount, starString, starsFor, usedBefore } from "../../domain/progress";
import type { UnitPagesProps } from "../types";
import { useKit } from "./context";
import type { KitActivity } from "./types";

/** The unit's first page: choose a level, then a task. */
export default function UnitHome({ session, base, unlockAll, bonusGames }: UnitPagesProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dialogs = useDialogs();
  const [params, setParams] = useSearchParams();
  const kit = useKit();
  const { c, rules: RULES, activities: ACTIVITIES } = kit;
  const { levelCount: LEVEL_COUNT, need: NEED, pass: PASS } = RULES;
  const { progress: p, isPending } = useMyProgress(session, kit.id, RULES);

  const wanted = Number(params.get("level") ?? 0);
  const L = wanted >= 0 && wanted < LEVEL_COUNT && isUnlocked(p, wanted, RULES, unlockAll) ? wanted : 0;
  const levelName = (level: number) => t(`levels.${level}`);
  const levels = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
  // A unit with one level has nothing to choose or open: it shows how far the child is instead.
  const single = LEVEL_COUNT === 1;
  // A scored activity the rules do not count is an extra game, listed under its own heading.
  const isExtra = (a: KitActivity) => a.scored && !RULES.scoredIds.includes(a.id);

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
      <div className="path" style={{ marginBlockEnd: 8 }}>
        {levels.map((level) => {
          const open = isUnlocked(p, level, RULES, unlockAll);
          const passed = passedCount(p, level, RULES);
          return (
            <button
              key={level}
              type="button"
              className={`lvl ${level === L ? "sel" : ""} ${open ? "" : "locked"}`}
              aria-pressed={level === L}
              onClick={() => (open ? setParams({ level: String(level) }) : dialogs.notify(t("home.lockedToast", { need: NEED })))}
            >
              <b>
                {open ? "" : "🔒 "}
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
      {L > 0 && !unlockAll && freeActivities(p, L, RULES).length >= NEED && <div className="tip blue">{t("home.otherTasks")}</div>}
      </>
      )}

      <h2>{single ? t("home.chooseTaskPlain") : t("home.chooseTask", { level: levelName(L) })}</h2>
      {[ACTIVITIES.filter((a) => !isExtra(a)), ACTIVITIES.filter(isExtra)].map((group, extras) => group.length > 0 && (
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
        {group.map((a) => {
          const best = p.best[L][a.id];
          const blocked = isBlocked(p, a.id, L, RULES, unlockAll);
          const used = usedBefore(p, a.id, L, RULES);
          const done = !blocked && best !== undefined && best >= PASS;
          const note = blocked ? t("home.usedNote", { level: levelName(used) }) : a.scored && best !== undefined ? (done ? t("home.doneNote") : t("home.retryNote", { pass: PASS })) : "";
          return (
            <button
              key={a.id}
              type="button"
              className={`act ${a.wide ? "wide" : ""} ${a.game ? "game" : ""} ${blocked ? "used" : ""} ${done ? "donecard" : ""}`}
              style={{ ["--c" as string]: a.color, ["--bg" as string]: a.bg }}
              onClick={() => {
                if (blocked) return dialogs.notify(t("home.usedToast", { used: levelName(used), level: levelName(L), free: freeActivities(p, L, RULES).length }));
                void navigate(a.id === "learn" ? `${base}/learn?level=${L}` : `${base}/play/${a.id}/${L}`);
              }}
            >
              <span className="ic" aria-hidden="true">
                {a.icon}
              </span>
              {a.scored && best !== undefined && !blocked && (
                <span className="score" style={{ color: done ? "#15803d" : "#b91c1c" }}>
                  {done ? "✓ " : ""}
                  {best}%
                </span>
              )}
              <h3>
                {c(`acts.${a.id}.n`)}
                {a.game && <span style={{ fontSize: 13, background: "#fff", borderRadius: 10, padding: "0 8px", verticalAlign: "middle", marginInlineStart: 6 }}>{t("common.game")}</span>}
              </h3>
              <p>{c(`acts.${a.id}.p`)}</p>
              {note && (
                <span className="note" style={{ color: blocked ? "#6b6f93" : done ? "#15803d" : "#b91c1c" }}>
                  {note}
                </span>
              )}
            </button>
          );
        })}
      </Content>
      </section>
      ))}
      <BonusCards bonusGames={bonusGames} base={base} level={L} progress={p} />
      <div className="footer" style={{ marginBlockStart: 20 }}>
        <button type="button" className="btn primary" onClick={() => void navigate(`${base}/report`)}>
          {t("home.report")}
        </button>
      </div>
      {dialogs.node}
    </>
  );
}
