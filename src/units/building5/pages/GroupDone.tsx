import { useState } from "react";
import type { Session } from "../../../data/types";
import { useMyProgress, useRecordAttempt } from "../../../app/session";
import { UNIT_ID } from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import { Note, Panel } from "../../kit/building/widgets";
import { activity } from "../config";
import { RULES } from "../rules";

/**
 * "I did it": one child writes for the whole group, so each member marks the group task as done
 * from their own sign-in. They say who they worked with to think of the group before pressing; the
 * names are not saved. The saved attempt says only that this child did the task.
 */
export function GroupDone({ session, groupmates }: { session: Session; /** Names already written by the roles, on the writer's device. */ groupmates: string }) {
  const { progress } = useMyProgress(session, UNIT_ID, RULES);
  const save = useRecordAttempt(session);
  const [typed, setTyped] = useState<string | null>(null);
  const names = typed ?? groupmates;
  const { id, floor } = activity("group");
  const done = progress.best[floor][id] !== undefined || save.isSuccess;
  return (
    <div id="group-done">
      <Panel title={c("group.part5")}>
        {done ? (
          <Note title={c("group.doneTitle")}>{c("group.doneBody")}</Note>
        ) : (
          <>
            <p>{c("group.doneIntro")}</p>
            <label className="field">
              <b>{c("group.withWhom")}</b>
              <input id="group-with" className="text" dir="auto" autoComplete="off" placeholder={c("group.withWhomHint")} value={names} onChange={(e) => setTyped(e.target.value)} />
            </label>
            <div className="footer">
              <button type="button" className="btn primary" disabled={!names.trim() || save.isPending} onClick={() => save.mutate({ unitId: UNIT_ID, activityId: id, level: floor, score: 100, correct: 1, total: 1, topics: {} })}>
                {c("group.doneButton")}
              </button>
            </div>
            {save.isError && <p role="alert">{c("finish.saveFailed")}</p>}
            <p className="sub">{c("group.doneNotSaved")}</p>
          </>
        )}
      </Panel>
    </div>
  );
}
