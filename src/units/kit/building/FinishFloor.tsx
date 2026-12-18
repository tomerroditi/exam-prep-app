import { Link } from "react-router";
import { useRecordAttempt } from "../../../app/session";
import { buildingActivity, useBuilding } from "./context";
import type { FloorProps } from "./types";
import { Note, Panel } from "./widgets";

/**
 * The "I finished" button at the end of a floor without a pass quiz (floor 2 in the author's
 * buildings). It is the floor's gate: pressing it saves a passed attempt of `id` and nothing else,
 * and opens the next floor. Its words are the floor's own, under `strings` (`f2` → `f2.finishTitle`…).
 */
export function FinishFloor({ id, strings, session, base, done }: FloorProps & { id: string; strings: string }) {
  const def = useBuilding();
  const c = def.kit.c;
  const level = buildingActivity(def, id).floor;
  const save = useRecordAttempt(session);
  const finish = () => save.mutate({ unitId: def.kit.id, activityId: id, level, score: 100, correct: 1, total: 1, topics: {} });
  const finished = done || save.isSuccess;
  return (
    <Panel title={c(`${strings}.finishTitle`)}>
      {finished ? (
        <>
          <Note title={c(`${strings}.finishedTitle`)}>{c(`${strings}.finished`)}</Note>
          <div className="footer">
            <Link className="btn primary" to={`${base}?level=${level + 1}`}>
              {c(`${strings}.toNext`)}
            </Link>
          </div>
        </>
      ) : (
        <>
          <p>{c(`${strings}.finishIntro`)}</p>
          <button type="button" className="btn primary" disabled={save.isPending} onClick={finish}>
            {c(`${strings}.finishButton`)}
          </button>
          {save.isError && <p className="sub">{c("finish.saveFailed")}</p>}
        </>
      )}
    </Panel>
  );
}
