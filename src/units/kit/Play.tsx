import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { levelLabel, levelTag } from "../../app/labels";
import { useMyProgress, usePreview, useRecordAttempt } from "../../app/session";
import { useLeaveGuard } from "../../components/LeaveGuard";
import { Content, Html } from "../../components/ui";
import { allLevelsPassed, isBlocked, isUnlocked } from "../../domain/progress";
import { newStickers, withRound, type Sticker } from "../../domain/stickers";
import { BigMoment, CountUp, ResultCheer } from "../../rewards/Celebration";
import { PlayFxProvider } from "../../rewards/PlayFx";
import { StickerRow } from "../../rewards/StickerBadge";
import type { UnitPagesProps } from "../types";
import { useKit } from "./context";
import { KitHelp } from "./Help";
import type { ActivityProps, ActivityResult, KitActivity } from "./types";

interface Finished {
  result: ActivityResult;
  score: number;
  /** The next level opened because of this round. */
  openedNext: boolean;
  allDone: boolean;
  /** This round beat the child's own earlier best in this task. */
  newBest: boolean;
  /** Stickers this round earned. */
  stickers: Sticker[];
}

function ResultScreen({ act, level, base, done, saveState, onAgain, onHelp }: { act: KitActivity; level: number; base: string; done: Finished; saveState: "saving" | "saved" | "failed"; onAgain: () => void; onHelp: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const preview = usePreview();
  const kit = useKit();
  const { c } = kit;
  const PASS = kit.rules.pass;
  const { score, result } = done;
  const passed = score >= PASS;
  const unit = kit.resultUnit?.(act.id) ?? c("finish.unitCorrect");
  const nextLevelName = levelLabel(t, level + 1, kit.levelName, kit.locale);
  // The big steps get the whole screen first; the result waits underneath.
  const [moment, setMoment] = useState<"unit" | "level" | null>(done.allDone ? "unit" : done.openedNext ? "level" : null);
  return (
    <>
    {moment && (
      <BigMoment title={moment === "unit" ? t("moments.unitDone.title") : t(kit.levelName ? "moments.levelOpen.titleOwn" : "moments.levelOpen.title", { level: levelLabel(t, level + 1, kit.levelName) })} onClose={() => setMoment(null)}>
        {moment === "unit" ? t("moments.unitDone.body") : t(kit.levelName ? "moments.levelOpen.bodyOwn" : "moments.levelOpen.body", { level: levelLabel(t, level + 1, kit.levelName) })}
      </BigMoment>
    )}
    <ResultCheer score={score} pass={PASS} newBest={done.newBest} quiet={moment !== null}>
      <StickerRow stickers={done.stickers} levelName={kit.levelName} />
    </ResultCheer>
    <Content className="card" locale={kit.locale} dir={kit.dir}>
      <div style={{ textAlign: "center" }}>
        <div className="sub">
          {c(`acts.${act.id}.n`)}
          {kit.rules.levelCount > 1 && ` · ${levelTag(t, level, kit.levelName, kit.locale)}`}
        </div>
        <div className="result-big">
          <CountUp to={score} suffix="%" />
        </div>
        <div>{c("finish.outOf", { good: result.correct, unit, total: result.total })}</div>
        <h2 style={{ marginBlockStart: 8 }}>{c(score >= 90 ? "finish.msg90" : passed ? "finish.msgPass" : score >= 50 ? "finish.msg50" : "finish.msgLow")}</h2>
      </div>
      {result.extra}
      {done.allDone && <Html className="tip green" html={c("finish.allDone")} />}
      {done.openedNext && <Html className="tip" html={c("finish.opened", { level: nextLevelName })} />}
      <div className="sub" style={{ textAlign: "center", marginBlockStart: 6 }} role="status">
        {preview ? t("preview.notSaved") : saveState === "saved" ? c("finish.saved") : saveState === "failed" ? c("finish.saveFailed") : ""}
      </div>
      <div className="footer" style={{ marginBlockStart: 14 }}>
        <button type="button" className="btn primary" onClick={onAgain}>
          {c(passed ? "finish.againImprove" : act.game ? "finish.againGame" : "finish.againRound")}
        </button>
        {done.openedNext && !kit.mapOnly && (
          <button type="button" className="btn" onClick={() => void navigate(`${base}?level=${level + 1}`)}>
            {c("finish.toLevel", { level: nextLevelName })}
          </button>
        )}
        {!passed && kit.helpHtml && (
          <button type="button" className="btn help" onClick={onHelp}>
            {c("finish.help")}
          </button>
        )}
        <button type="button" className="btn home" onClick={() => void navigate(`${base}?level=${level}`)}>
          {t("common.toTasks")}
        </button>
      </div>
    </Content>
    </>
  );
}

/** Plays one activity at one level. A new activity or level in the address starts a fresh round. */
export default function Play(props: UnitPagesProps) {
  const { activityId, level } = useParams();
  return <PlayRound key={`${activityId}/${level}`} {...props} />;
}

function PlayRound({ session, base, unlockAll }: UnitPagesProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const kit = useKit();
  const { c, rules: RULES } = kit;
  const { progress, isPending } = useMyProgress(session, kit.id, RULES);
  const save = useRecordAttempt(session);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<Finished | null>(null);
  const [helpTopic, setHelpTopic] = useState<string | null>(null);

  const act = kit.activities.find((a) => a.id === params.activityId);
  const level = Number(params.level);
  // The URL is user input: a locked level or a closed activity typed by hand goes back home.
  const allowed = !isPending && act?.scored && Number.isInteger(level) && level >= 0 && level < RULES.levelCount && isUnlocked(progress, level, RULES, unlockAll) && (done || !isBlocked(progress, act.id, level, RULES, unlockAll));
  // Mid-round, leaving by any way (a button, the sidebar, the browser's Back) asks first.
  const guard = useLeaveGuard(!!allowed && !done, t("play.leaveConfirm"));
  if (isPending) return <p className="sub">{t("common.loading")}</p>;
  if (!act || !allowed) return <Navigate to={base} replace />;

  function finish(result: ActivityResult) {
    const score = result.score ?? Math.round((result.correct / result.total) * 100);
    const wasOpen = isUnlocked(progress, level + 1, RULES, unlockAll);
    const wasAllDone = allLevelsPassed(progress, RULES);
    const after = withRound(progress, { activityId: act!.id, level, score });
    const oldBest = progress.best[level][act!.id];
    setDone({
      result,
      score,
      openedNext: !wasOpen && isUnlocked(after, level + 1, RULES, unlockAll),
      allDone: !wasAllDone && allLevelsPassed(after, RULES),
      // A first round has nothing to beat, so it is not called a record.
      newBest: oldBest !== undefined && score > oldBest,
      stickers: newStickers(progress, after, RULES),
    });
    save.mutate({ unitId: kit.id, activityId: act!.id, level, score, correct: result.correct, total: result.total, topics: result.topics });
    window.scrollTo(0, 0);
  }

  const props: ActivityProps = { level, onFinish: finish, onHelp: setHelpTopic };
  const leave = () => void navigate(`${base}?level=${level}`);

  return (
    <>
      {done ? (
        <ResultScreen
          act={act}
          level={level}
          base={base}
          done={done}
          saveState={save.isSuccess ? "saved" : save.isError ? "failed" : "saving"}
          onHelp={() => setHelpTopic(act.topic ?? "noun")}
          onAgain={() => {
            setDone(null);
            setRound((n) => n + 1);
          }}
        />
      ) : (
        <>
          <div className="row">
            <Content locale={kit.locale} dir={kit.dir}>
              {RULES.levelCount > 1 && <span className="tag">{levelTag(t, level, kit.levelName, kit.locale)}</span>}
              <h2>
                {act.icon} {c(`acts.${act.id}.n`)}
              </h2>
            </Content>
            <button type="button" className="btn home" onClick={leave}>
              {t("common.toTasks")}
            </button>
          </div>
          <PlayFxProvider key={round}>
            <Content locale={kit.locale} dir={kit.dir}>{kit.renderActivity(act, props)}</Content>
          </PlayFxProvider>
          <div className="footer play-end">
            <button type="button" className="btn home" onClick={leave}>
              {t("common.backToTasks")}
            </button>
          </div>
        </>
      )}
      {helpTopic && <KitHelp topic={helpTopic} onClose={() => setHelpTopic(null)} />}
      {guard}
    </>
  );
}
