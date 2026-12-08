import { useState, type ComponentType } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress, useRecordAttempt } from "../app/session";
import { Content, HelpModal, Html, useDialogs } from "../components/ui";
import { UNIT_ID, type Topic } from "../content/nouns";
import { c } from "../content/nouns/strings";
import type { Session } from "../data";
import { allLevelsPassed, isBlocked, isUnlocked } from "../domain/progress";
import Balloons from "../units/nouns/activities/Balloons";
import Boxes from "../units/nouns/activities/Boxes";
import Find from "../units/nouns/activities/Find";
import Memory from "../units/nouns/activities/Memory";
import Mole from "../units/nouns/activities/Mole";
import Quiz from "../units/nouns/activities/Quiz";
import Sort from "../units/nouns/activities/Sort";
import { LEVEL_COUNT, PASS, activityById, type ActivityDef } from "../units/nouns/config";
import { isQuizId } from "../units/nouns/generators";
import { RULES } from "../units/nouns/rules";
import type { ActivityProps, ActivityResult } from "../units/nouns/types";

const GAMES: Partial<Record<string, ComponentType<ActivityProps>>> = { balloons: Balloons, mole: Mole, sort: Sort, memory: Memory, boxes: Boxes, find: Find };

interface Finished {
  result: ActivityResult;
  score: number;
  /** The next level opened because of this round. */
  openedNext: boolean;
  allDone: boolean;
}

function ResultScreen({ act, level, done, saveState, onAgain, onHelp }: { act: ActivityDef; level: number; done: Finished; saveState: "saving" | "saved" | "failed"; onAgain: () => void; onHelp: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { score, result } = done;
  const passed = score >= PASS;
  const unit = c(act.id === "memory" ? "finish.unitPairs" : act.id === "mole" ? "finish.unitRabbits" : "finish.unitCorrect");
  const nextLevelName = t(`levels.${level + 1}`, { lng: "he" });
  return (
    <Content className="card">
      <div style={{ textAlign: "center" }}>
        <div className="sub">
          {c(`acts.${act.id}.n`)} · {t("level", { name: t(`levels.${level}`, { lng: "he" }), lng: "he" })}
        </div>
        <div style={{ fontSize: 54 }}>{score >= 90 ? "🏆" : passed ? "🌟" : score >= 50 ? "💪" : "🌱"}</div>
        <div className="result-big">{score}%</div>
        <div>{c("finish.outOf", { good: result.correct, unit, total: result.total })}</div>
        <h2 style={{ marginBlockStart: 8 }}>{c(score >= 90 ? "finish.msg90" : passed ? "finish.msgPass" : score >= 50 ? "finish.msg50" : "finish.msgLow")}</h2>
      </div>
      {result.extra}
      {done.allDone && <Html className="tip green" html={c("finish.allDone")} />}
      {done.openedNext && <Html className="tip" html={c("finish.opened", { level: nextLevelName })} />}
      <div className="sub" style={{ textAlign: "center", marginBlockStart: 6 }} role="status">
        {saveState === "saved" ? c("finish.saved") : saveState === "failed" ? c("finish.saveFailed") : ""}
      </div>
      <div className="footer" style={{ marginBlockStart: 14 }}>
        <button type="button" className="btn primary" onClick={onAgain}>
          {c(passed ? "finish.againImprove" : act.game ? "finish.againGame" : "finish.againRound")}
        </button>
        {done.openedNext && (
          <button type="button" className="btn" onClick={() => void navigate(`/?level=${level + 1}`)}>
            {c("finish.toLevel", { level: nextLevelName })}
          </button>
        )}
        {!passed && (
          <button type="button" className="btn help" onClick={onHelp}>
            {c("finish.help")}
          </button>
        )}
        <button type="button" className="btn home" onClick={() => void navigate(`/?level=${level}`)}>
          {t("common.home")}
        </button>
      </div>
    </Content>
  );
}

export default function Play({ session }: { session: Session }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const dialogs = useDialogs();
  const { progress, isPending } = useMyProgress(session);
  const save = useRecordAttempt(session);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<Finished | null>(null);
  const [helpTopic, setHelpTopic] = useState<Topic | null>(null);

  const act = activityById(params.activityId ?? "");
  const level = Number(params.level);
  const unlockAll = session.classRoom?.unlockAll ?? false;
  if (isPending) return <p className="sub">{t("common.loading")}</p>;
  // The URL is user input: a locked level or a closed activity typed by hand goes back home.
  const allowed = act?.scored && Number.isInteger(level) && level >= 0 && level < LEVEL_COUNT && isUnlocked(progress, level, RULES, unlockAll) && (done || !isBlocked(progress, act.id, level, RULES, unlockAll));
  if (!act || !allowed) return <Navigate to="/" replace />;

  function finish(result: ActivityResult) {
    const score = result.score ?? Math.round((result.correct / result.total) * 100);
    const wasOpen = isUnlocked(progress, level + 1, RULES, unlockAll);
    const wasAllDone = allLevelsPassed(progress, RULES);
    const best = progress.best.map((b, i) => (i === level ? { ...b, [act!.id]: Math.max(b[act!.id] ?? 0, score) } : b));
    const after = { ...progress, best };
    setDone({ result, score, openedNext: !wasOpen && isUnlocked(after, level + 1, RULES, unlockAll), allDone: !wasAllDone && allLevelsPassed(after, RULES) });
    save.mutate({ unitId: UNIT_ID, activityId: act!.id, level, score, correct: result.correct, total: result.total, topics: result.topics });
    window.scrollTo(0, 0);
  }

  const props: ActivityProps = { level, onFinish: finish, onHelp: setHelpTopic };
  const Game = GAMES[act.id];
  const leave = () => dialogs.confirm(t("play.leaveConfirm"), () => void navigate(`/?level=${level}`));

  return (
    <>
      {done ? (
        <ResultScreen
          act={act}
          level={level}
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
              {t("common.home")}
            </button>
          </div>
          <Content>{Game ? <Game key={round} {...props} /> : isQuizId(act.id) ? <Quiz key={round} quizId={act.id} {...props} /> : null}</Content>
          <div className="footer">
            <button type="button" className="btn home" onClick={leave}>
              {t("common.backHome")}
            </button>
          </div>
        </>
      )}
      {helpTopic && <HelpModal topic={helpTopic} onClose={() => setHelpTopic(null)} />}
      {dialogs.node}
    </>
  );
}
