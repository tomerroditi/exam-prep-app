import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../app/labels";
import { useMyProgress, useSignOut } from "../app/session";
import { Content, useDialogs } from "../components/ui";
import { c } from "../content/nouns/strings";
import type { Session } from "../data";
import { freeActivities, isBlocked, isUnlocked, passedCount, starString, starsFor, usedBefore } from "../domain/progress";
import { ACTIVITIES, LEVEL_COUNT, NEED, PASS } from "../units/nouns/config";
import { RULES } from "../units/nouns/rules";

export default function Home({ session }: { session: Session }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signOut = useSignOut();
  const dialogs = useDialogs();
  const [params, setParams] = useSearchParams();
  const { progress: p, isPending } = useMyProgress(session);
  const unlockAll = session.classRoom?.unlockAll ?? false;
  const name = session.profile.displayName;

  const wanted = Number(params.get("level") ?? 0);
  const L = wanted >= 0 && wanted < LEVEL_COUNT && isUnlocked(p, wanted, RULES, unlockAll) ? wanted : 0;
  const levelName = (level: number) => t(`levels.${level}`);
  const levels = Array.from({ length: LEVEL_COUNT }, (_, i) => i);

  if (isPending) return <p className="sub">{t("common.loading")}</p>;

  return (
    <>
      <div className="top">
        <Content>
          <span className="tag">{c("unit.tag")}</span>
          <h1>🎈 {c("unit.title")}</h1>
          <div className="sub">{c("unit.subtitle")}</div>
        </Content>
      </div>
      <div className="card hello">
        <div className="avatar" aria-hidden="true">
          {name.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          {/* The name is user text: isolate it so a Latin name does not reorder the Hebrew sentence. */}
          <b style={{ fontSize: 20 }} dir="auto">
            {t("home.hello", { name })}
          </b>
          <div className="sub">
            {session.classRoom && <bdi>{t("home.classLine", { cls: classLabel(t, session.classRoom) })}</bdi>} · {t(passedCount(p, 0, RULES) ? "home.keepGoing" : "home.letsStart")}
          </div>
        </div>
      </div>
      <div style={{ textAlign: "center", margin: "-6px 0 16px" }}>
        <button type="button" className="btn" onClick={() => dialogs.confirm(t("home.notMeConfirm", { name }), () => void signOut())}>
          {t("home.notMe")}
        </button>
      </div>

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
              <small>{t(`levelDesc.${level}`)}</small>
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
        {unlockAll ? t("home.unlockedByTeacher") : t("home.unlockRule", { need: NEED, pass: PASS })}
      </p>
      {L > 0 && !unlockAll && freeActivities(p, L, RULES).length >= NEED && <div className="tip blue">{t("home.otherTasks")}</div>}

      <h2>{t("home.chooseTask", { level: levelName(L) })}</h2>
      <Content className="acts">
        {ACTIVITIES.map((a) => {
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
                void navigate(a.id === "learn" ? "/learn" : `/play/${a.id}/${L}`);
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
      <div className="footer" style={{ marginBlockStart: 20 }}>
        <button type="button" className="btn primary" onClick={() => void navigate("/report")}>
          {t("home.report")}
        </button>
      </div>
      {dialogs.node}
    </>
  );
}
