import { useState, type ComponentType } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress, usePreview, useRecordAttempt } from "../../../app/session";
import { Content, HelpModal, Html, useDialogs } from "../../../components/ui";
import { UNIT_ID, type Topic } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";
import { allLevelsPassed, isBlocked, isUnlocked } from "../../../domain/progress";
import { newStickers, withRound, type Sticker } from "../../../domain/stickers";
import { BigMoment, CountUp, ResultCheer } from "../../../rewards/Celebration";
import { PlayFxProvider } from "../../../rewards/PlayFx";
import { StickerRow } from "../../../rewards/StickerBadge";
import type { UnitPagesProps } from "../../types";
import Balloons from "../activities/Balloons";
import Boxes from "../activities/Boxes";
import Find from "../activities/Find";
import Memory from "../activities/Memory";
import Mole from "../activities/Mole";
import Quiz from "../activities/Quiz";
import Sort from "../activities/Sort";
import { LEVEL_COUNT, PASS, activityById, type ActivityDef } from "../config";
import { isQuizId } from "../generators";
import { RULES } from "../rules";
import type { ActivityProps, ActivityResult } from "../types";

const GAMES: Partial<Record<string, ComponentType<ActivityProps>>> = { balloons: Balloons, mole: Mole, sort: Sort, memory: Memory, boxes: Boxes, find: Find };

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

function ResultScreen({ act, level, base, done, saveState, onAgain, onHelp }: { act: ActivityDef; level: number; base: string; done: Finished; saveState: "saving" | "saved" | "failed"; onAgain: () => void; onHelp: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const preview = usePreview();
  const { score, result } = done;
  const passed = score >= PASS;
  const unit = c(act.id === "memory" ? "finish.unitPairs" : act.id === "mole" ? "finish.unitRabbits" : "finish.unitCorrect");
  const nextLevelName = t(`levels.${level + 1}`, { lng: "he" });
  // The big steps get the whole screen first; the result waits underneath.
  const [moment, setMoment] = useState<"unit" | "level" | null>(done.allDone ? "unit" : done.openedNext ? "level" : null);
  return (
    <>
    {moment && (
      <BigMoment title={t(moment === "unit" ? "moments.unitDone.title" : "moments.levelOpen.title")} onClose={() => setMoment(null)}>
        {moment === "unit" ? t("moments.unitDone.body") : t("moments.levelOpen.body", { level: t(`levels.${level + 1}`) })}
      </BigMoment>
    )}
    <ResultCheer score={score} pass={PASS} newBest={done.newBest} quiet={moment !== null}>
      <StickerRow stickers={done.stickers} />
    </ResultCheer>
    <Content className="card">
      <div style={{ textAlign: "center" }}>
        <div className="sub">
          {c(`acts.${act.id}.n`)} · {t("level", { name: t(`levels.${level}`, { lng: "he" }), lng: "he" })}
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
        {done.openedNext && (
          <button type="button" className="btn" onClick={() => void navigate(`${base}?level=${level + 1}`)}>
            {c("finish.toLevel", { level: nextLevelName })}
          </button>
        )}
        {!passed && (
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

export default function Play({ session, base, unlockAll }: UnitPagesProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const dialogs = useDialogs();
  const { progress, isPending } = useMyProgress(session, UNIT_ID, RULES);
  const save = useRecordAttempt(session);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<Finished | null>(null);
  const [helpTopic, setHelpTopic] = useState<Topic | null>(null);

  const act = activityById(params.activityId ?? "");
  const level = Number(params.level);
  if (isPending) return <p className="sub">{t("common.loading")}</p>;
  // The URL is user input: a locked level or a closed activity typed by hand goes back home.
  const allowed = act?.scored && Number.isInteger(level) && level >= 0 && level < LEVEL_COUNT && isUnlocked(progress, level, RULES, unlockAll) && (done || !isBlocked(progress, act.id, level, RULES, unlockAll));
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
    save.mutate({ unitId: UNIT_ID, activityId: act!.id, level, score, correct: result.correct, total: result.total, topics: result.topics });
    window.scrollTo(0, 0);
  }

  const props: ActivityProps = { level, onFinish: finish, onHelp: setHelpTopic };
  const Game = GAMES[act.id];
  const leave = () => dialogs.confirm(t("play.leaveConfirm"), () => void navigate(`${base}?level=${level}`));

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
            <Content>
              <span className="tag">{t("level", { name: t(`levels.${level}`, { lng: "he" }), lng: "he" })}</span>
              <h2>
                {act.icon} {c(`acts.${act.id}.n`)}
              </h2>
            </Content>
            <button type="button" className="btn home" onClick={leave}>
              {t("common.toTasks")}
            </button>
          </div>
          <PlayFxProvider key={round}>
            <Content>{Game ? <Game {...props} /> : isQuizId(act.id) ? <Quiz quizId={act.id} {...props} /> : null}</Content>
          </PlayFxProvider>
          <div className="footer play-end">
            <button type="button" className="btn home" onClick={leave}>
              {t("common.backToTasks")}
            </button>
          </div>
        </>
      )}
      {helpTopic && <HelpModal topic={helpTopic} onClose={() => setHelpTopic(null)} />}
      {dialogs.node}
    </>
  );
}
