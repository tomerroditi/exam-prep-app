import { useState } from "react";
import { useBuilding } from "./context";
import { shareText, writingText, type ShareOutcome } from "./shareText";

/** Sends what the child wrote to the teacher, by an app the child picks. Its words are the unit's own, under `strings`. */
export function SendToTeacher({ strings, parts }: { strings: string; parts: { label: string; text: string }[] }) {
  const { c } = useBuilding().kit;
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null);
  return (
    <div className="b5-send">
      <b>{c(`${strings}.title`)}</b>
      <p>{c(`${strings}.body`)}</p>
      <button type="button" className="btn primary" onClick={() => void shareText(writingText(c(`${strings}.heading`), parts)).then(setOutcome)}>
        {c(`${strings}.button`)}
      </button>
      {outcome && outcome !== "cancelled" && <p role="status">{c(`${strings}.${outcome}`)}</p>}
    </div>
  );
}
